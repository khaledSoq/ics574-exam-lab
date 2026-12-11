import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { Link2, Maximize2, Plus, RotateCcw, Rows3, Trash2, X } from "lucide-react";
import { readSaved, useExporting } from "./export-context";
import { usePersist } from "./persist";

export type BoardRole = "stage" | "tool" | "box";

export type BoardBox = {
  id: string;
  x: number;
  y: number;
  title: string;
  body: string;
  role?: BoardRole;
  stageId?: string;
  moved?: boolean;
};

export type BoardEdge = {
  id: string;
  from: string;
  to: string;
  label: string;
};

type ModelBox = {
  title: string;
  body: string;
  x: number;
  y: number;
  role?: BoardRole;
  stage?: string;
};

type ModelEdge = { from: number; to: number; label: string };

const STAGES = ["Capture", "Ingest", "Store", "Compute", "Use"] as const;

/** The cardinalities the ERD lecture and the papers use, parent side first. */
export const CARDINALITIES = [
  { card: "1 to 0..*", name: "one to many, optional" },
  { card: "1 to 1..*", name: "one to many, mandatory" },
  { card: "1 to 1", name: "one to one" },
  { card: "1 to 0..1", name: "one to one, optional" },
  { card: "0..* to 0..*", name: "many to many, needs a bridge table" },
];

export function cardName(card: string) {
  return CARDINALITIES.find((c) => c.card === card)?.name ?? "";
}

/** Split an ERD arrow label into its relationship name and its cardinality. */
export function splitLabel(label: string): { verb: string; card: string } {
  const end = "(0\\.\\.1|0\\.\\.\\*|1\\.\\.\\*|1)";
  const found = label.match(new RegExp(`^(.*?)\\s*${end}\\s*(?:to|–|—|-)\\s*${end}\\s*$`));
  if (!found) return { verb: label.trim(), card: "" };
  return { verb: found[1].trim(), card: `${found[2]} to ${found[3]}` };
}

export function joinLabel(verb: string, card: string) {
  return [verb.trim(), card].filter(Boolean).join(" ");
}

function CardSelect({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
  return (
    <select value={value} onChange={(event) => onChange(event.target.value)} aria-label={label} className="min-h-11 w-full min-w-0 rounded-xl border border-line bg-card px-2 text-base">
      {!value && <option value="">Cardinality…</option>}
      {CARDINALITIES.map((c) => (
        <option key={c.card} value={c.card}>
          {c.card} ({c.name})
        </option>
      ))}
      {value && !cardName(value) && <option value={value}>{value}</option>}
    </select>
  );
}

type Drag = {
  id: string;
  pointerId: number;
  px: number;
  py: number;
  ox: number;
  oy: number;
  moved: boolean;
};

function makeStages(width = 360, height = 560): BoardBox[] {
  return stageSpots(width, height).map((spot) => ({
    id: `stage-${spot.title}`,
    x: spot.x,
    y: spot.y,
    title: spot.title,
    body: "",
    role: "stage",
  }));
}

function stageSpots(width: number, height: number): { title: string; x: number; y: number }[] {
  const wide = width >= 680;
  return STAGES.map((title, index) => {
    if (wide) {
      const col = (width - 24) / STAGES.length;
      return { title, x: 12 + index * col, y: 16 };
    }
    const row = Math.max(56, (height - 16) / STAGES.length);
    return { title, x: 12, y: 8 + index * row };
  });
}

type BoardProps = {
  storageKey: string;
  title: string;
  help: string;
  variant: "pipeline" | "erd";
  presets?: string[];
  edgeDefault?: string;
  model?: { boxes: ModelBox[]; edges: ModelEdge[] };
};

export function DiagramBoard(props: BoardProps) {
  if (useExporting()) return <BoardExport storageKey={props.storageKey} title={props.title} variant={props.variant} />;
  return <DiagramBoardLive {...props} />;
}

/** The saved drawing as text: each box, then each arrow, for the answers file. */
function BoardExport({ storageKey, title, variant }: { storageKey: string; title: string; variant: "pipeline" | "erd" }) {
  const boxes = readSaved<BoardBox[]>(`${storageKey}-boxes`, []);
  const edges = readSaved<BoardEdge[]>(`${storageKey}-edges`, []);
  const name = (id: string) => boxes.find((b) => b.id === id)?.title ?? "?";
  const lines =
    variant === "pipeline"
      ? boxes
          .filter((b) => b.role === "tool")
          .map((b) => `${boxes.find((st) => st.id === b.stageId)?.title ?? "No stage"}: ${b.title}${b.body.trim() ? ` (${b.body.trim().replace(/\s*\n\s*/g, "; ")})` : ""}`)
      : boxes.map((b) => `${b.title}${b.body.trim() ? `: ${b.body.trim().split(/\s*\n\s*/).join(", ")}` : ""}`);
  const tidyLabel = (label: string) => {
    if (variant !== "erd") return label.trim();
    const parts = splitLabel(label);
    if (!parts.card) return label.trim();
    const named = cardName(parts.card);
    return `${joinLabel(parts.verb, parts.card)}${named ? ` (${named})` : ""}`;
  };
  const links = edges.map((e) => `${name(e.from)} → ${name(e.to)}${tidyLabel(e.label) ? `: ${tidyLabel(e.label)}` : ""}`);
  const drawn = lines.length + links.length > 0;
  return <div data-x="board" data-title={title} data-answered={drawn ? "1" : "0"} data-boxes={JSON.stringify(lines)} data-links={JSON.stringify(links)} />;
}

function DiagramBoardLive({
  storageKey,
  title,
  help,
  variant,
  presets = [],
  edgeDefault = "",
  model,
}: {
  storageKey: string;
  title: string;
  help: string;
  variant: "pipeline" | "erd";
  presets?: string[];
  edgeDefault?: string;
  model?: { boxes: ModelBox[]; edges: ModelEdge[] };
}) {
  const [boxes, setBoxes] = usePersist<BoardBox[]>(`${storageKey}-boxes`, variant === "pipeline" ? makeStages() : []);
  const [edges, setEdges] = usePersist<BoardEdge[]>(`${storageKey}-edges`, []);
  const [open, setOpen] = useState(false);
  const [linking, setLinking] = useState(false);
  const [linkFrom, setLinkFrom] = useState<string | null>(null);
  const [edgeLabel, setEdgeLabel] = useState(edgeDefault);
  const [verb, setVerb] = useState("");
  const [card, setCard] = useState(() => splitLabel(edgeDefault).card || "1 to 0..*");
  const [selected, setSelected] = useState<string | null>(null);
  const [activeStage, setActiveStage] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [reason, setReason] = useState("");
  const frameRef = useRef<HTMLDivElement>(null);
  const boxesRef = useRef(boxes);
  const edgesRef = useRef(edges);
  const linkingRef = useRef(false);
  const pos = useRef(new Map<string, { x: number; y: number }>());
  const boxEls = useRef(new Map<string, HTMLDivElement>());
  const lineEls = useRef(new Map<string, SVGLineElement>());
  const labelEls = useRef(new Map<string, SVGTextElement>());
  const drag = useRef<Drag | null>(null);
  const nameRef = useRef<HTMLInputElement>(null);

  boxesRef.current = boxes;
  edgesRef.current = edges;
  linkingRef.current = linking;

  useEffect(() => {
    const next = new Map<string, { x: number; y: number }>();
    for (const box of boxes) next.set(box.id, { x: box.x, y: box.y });
    pos.current = next;
  }, [boxes]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    const frameId = requestAnimationFrame(() => {
      const frame = frameRef.current;
      if (!frame || variant !== "pipeline") return;
      const current = boxesRef.current;
      if (current.some((box) => box.moved || box.role === "tool")) return;
      const spots = stageSpots(frame.clientWidth, frame.clientHeight);
      setBoxes(
        spots.map((spot) => ({
          id: `stage-${spot.title}`,
          x: spot.x,
          y: spot.y,
          title: spot.title,
          body: "",
          role: "stage" as const,
        })),
      );
    });
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
      cancelAnimationFrame(frameId);
    };
  }, [open, variant, setBoxes]);

  const stageBoxes = boxes.filter((box) => box.role === "stage");
  const active =
    stageBoxes.find((box) => box.id === activeStage) ?? stageBoxes[0] ?? null;
  const selectedBox = boxes.find((box) => box.id === selected) ?? null;
  const toolCount = boxes.filter((box) => box.role === "tool").length;

  function anchor(id: string, point: { x: number; y: number }) {
    const el = boxEls.current.get(id);
    return {
      x: point.x + (el?.offsetWidth ?? 144) / 2,
      y: point.y + (el?.offsetHeight ?? 56) / 2,
    };
  }

  function paint(id: string) {
    const point = pos.current.get(id);
    const el = boxEls.current.get(id);
    if (point && el) {
      el.style.transform = `translate3d(${point.x}px, ${point.y}px, 0)`;
    }
    for (const edge of edgesRef.current) {
      if (edge.from !== id && edge.to !== id) continue;
      const from = pos.current.get(edge.from);
      const to = pos.current.get(edge.to);
      if (!from || !to) continue;
      const a = anchor(edge.from, from);
      const b = anchor(edge.to, to);
      const line = lineEls.current.get(edge.id);
      const label = labelEls.current.get(edge.id);
      if (line) {
        line.setAttribute("x1", String(a.x));
        line.setAttribute("y1", String(a.y));
        line.setAttribute("x2", String(b.x));
        line.setAttribute("y2", String(b.y));
      }
      if (label) {
        label.setAttribute("x", String((a.x + b.x) / 2));
        label.setAttribute("y", String((a.y + b.y) / 2 - 8));
      }
    }
  }

  function onBoxPointerDown(event: ReactPointerEvent<HTMLDivElement>, id: string) {
    if (event.button !== 0 && event.pointerType === "mouse") return;
    event.stopPropagation();
    event.preventDefault();
    const box = boxesRef.current.find((item) => item.id === id);
    if (!box) return;
    const start: Drag = {
      id,
      pointerId: event.pointerId,
      px: event.clientX,
      py: event.clientY,
      ox: box.x,
      oy: box.y,
      moved: false,
    };
    drag.current = start;
    event.currentTarget.setPointerCapture(event.pointerId);

    const move = (ev: PointerEvent) => {
      const activeDrag = drag.current;
      if (!activeDrag || ev.pointerId !== activeDrag.pointerId) return;
      const dx = ev.clientX - activeDrag.px;
      const dy = ev.clientY - activeDrag.py;
      if (!activeDrag.moved && Math.hypot(dx, dy) < 8) return;
      if (linkingRef.current) return;
      activeDrag.moved = true;
      const frame = frameRef.current;
      const board = frame?.firstElementChild as HTMLElement | null;
      const node = boxEls.current.get(activeDrag.id);
      const maxX = Math.max(8, (board?.clientWidth ?? frame?.clientWidth ?? 320) - (node?.offsetWidth ?? 144) - 8);
      const maxY = Math.max(8, (board?.clientHeight ?? frame?.clientHeight ?? 640) - (node?.offsetHeight ?? 56) - 8);
      const x = Math.min(maxX, Math.max(8, activeDrag.ox + dx));
      const y = Math.min(maxY, Math.max(8, activeDrag.oy + dy));
      pos.current.set(activeDrag.id, { x, y });
      paint(activeDrag.id);
    };

    const up = (ev: PointerEvent) => {
      if (ev.pointerId !== start.pointerId) return;
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      const activeDrag = drag.current;
      drag.current = null;
      if (!activeDrag) return;
      if (!activeDrag.moved) {
        handleTap(activeDrag.id);
        return;
      }
      const point = pos.current.get(activeDrag.id);
      if (!point) return;
      setBoxes((current) =>
        current.map((item) => (item.id === activeDrag.id ? { ...item, x: point.x, y: point.y, moved: true } : item)),
      );
    };

    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  }

  function handleTap(id: string) {
    const box = boxesRef.current.find((item) => item.id === id);
    if (!box) return;
    if (linkingRef.current) {
      setLinkFrom((from) => {
        if (!from) return id;
        if (from !== id) {
          const label = variant === "erd" ? joinLabel(verb, card) : edgeLabel.trim();
          setEdges((current) => [...current, { id: crypto.randomUUID(), from, to: id, label }]);
        }
        return null;
      });
      setSelected(id);
      return;
    }
    setSelected(id);
    if (box.role === "stage") {
      setActiveStage(id);
      if (draft.trim()) addTool(box);
    }
    if (box.role === "tool") setActiveStage(box.stageId ?? null);
  }

  function ensureStage(name: string) {
    const found = boxes.find((box) => box.role === "stage" && box.title === name);
    if (found) {
      setActiveStage(found.id);
      setSelected(found.id);
      return;
    }
    const frame = frameRef.current;
    const spots = stageSpots(frame?.clientWidth ?? 360, frame?.clientHeight ?? 560);
    const spot = spots.find((item) => item.title === name) ?? { x: 12, y: 12 };
    const id = `stage-${name}`;
    setBoxes((current) => [
      ...current,
      { id, x: spot.x, y: spot.y, title: name, body: "", role: "stage" },
    ]);
    setActiveStage(id);
    setSelected(id);
  }

  function addTool(stageOverride?: BoardBox) {
    const name = draft.trim();
    const stage = stageOverride ?? boxes.find((box) => box.id === activeStage && box.role === "stage") ?? active;
    if (!name || !stage) return;
    const frame = frameRef.current;
    const wide = (frame?.clientWidth ?? 0) >= 680;
    const siblings = boxes.filter((box) => box.stageId === stage.id).length;
    const next: BoardBox = {
      id: crypto.randomUUID(),
      x: wide ? stage.x : Math.min(stage.x + 156, Math.max(12, (frame?.clientWidth ?? 360) - 172)),
      y: wide ? stage.y + 78 + siblings * 72 : stage.y + (siblings % 3) * 64,
      title: name,
      body: reason.trim(),
      role: "tool",
      stageId: stage.id,
      moved: true,
    };
    setBoxes((current) => [...current, next]);
    setSelected(next.id);
    setDraft("");
    setReason("");
  }

  function addPreset(name: string) {
    const frame = frameRef.current;
    const count = boxes.length;
    const next: BoardBox = {
      id: crypto.randomUUID(),
      x: 16 + (count % 2) * Math.max(150, ((frame?.clientWidth ?? 360) - 40) / 2),
      y: 16 + Math.floor(count / 2) * 120,
      title: name,
      body: "",
      role: "box",
      moved: true,
    };
    setBoxes((current) => [...current, next]);
    setSelected(next.id);
  }

  function updateSelected(patch: Partial<BoardBox>) {
    if (!selected) return;
    setBoxes((current) => current.map((box) => (box.id === selected ? { ...box, ...patch } : box)));
  }

  function removeBox(id: string) {
    setBoxes((current) => current.filter((box) => box.id !== id));
    setEdges((current) => current.filter((edge) => edge.from !== id && edge.to !== id));
    if (selected === id) setSelected(null);
    if (activeStage === id) setActiveStage(null);
    if (linkFrom === id) setLinkFrom(null);
  }

  function placeModel() {
    if (!model) return;
    const frame = frameRef.current;
    const width = Math.max(frame?.clientWidth ?? 360, 280);
    const height = Math.max(frame?.clientHeight ?? 480, 240);
    const wide = width >= 680;
    let seeded: BoardBox[];
    if (variant === "pipeline") {
      const spots = new Map(stageSpots(width, height).map((spot) => [spot.title, spot]));
      const counts = new Map<string, number>();
      const stageIdByTitle = new Map<string, string>();
      for (const box of model.boxes) {
        if (box.role === "stage") stageIdByTitle.set(box.title, `stage-${box.title}`);
      }
      seeded = model.boxes.map((box) => {
        if (box.role === "stage") {
          const spot = spots.get(box.title) ?? { x: 12, y: 12 };
          return {
            id: `stage-${box.title}`,
            x: spot.x,
            y: spot.y,
            title: box.title,
            body: box.body,
            role: "stage" as const,
            moved: true,
          };
        }
        const stageTitle = box.stage ?? "";
        const spot = spots.get(stageTitle);
        const n = counts.get(stageTitle) ?? 0;
        counts.set(stageTitle, n + 1);
        return {
          id: crypto.randomUUID(),
          x: spot ? (wide ? spot.x : Math.min(spot.x + 156, Math.max(12, width - 172))) : 16,
          y: spot ? (wide ? spot.y + 72 + n * 68 : spot.y + n * 36) : 16,
          title: box.title,
          body: box.body,
          role: "tool" as const,
          stageId: stageIdByTitle.get(stageTitle),
          moved: true,
        };
      });
    } else {
      const cols = width >= 640 ? 3 : 2;
      const colW = (width - 16) / cols;
      const rows = Math.ceil(model.boxes.length / cols);
      const rowH = Math.max(112, (height - 16) / rows);
      seeded = model.boxes.map((box, index) => ({
        id: crypto.randomUUID(),
        x: 8 + (index % cols) * colW,
        y: 8 + Math.floor(index / cols) * rowH,
        title: box.title,
        body: box.body,
        role: "box" as const,
        moved: true,
      }));
    }
    setBoxes(seeded);
    setEdges(
      model.edges.map((edge) => ({
        id: crypto.randomUUID(),
        from: seeded[edge.from]?.id ?? "",
        to: seeded[edge.to]?.id ?? "",
        label: edge.label,
      })),
    );
    setSelected(null);
    setLinkFrom(null);
  }

  function tidy() {
    const frame = frameRef.current;
    const width = frame?.clientWidth ?? 360;
    const height = frame?.clientHeight ?? 520;
    if (variant === "pipeline") {
      const spots = new Map(stageSpots(width, height).map((spot) => [spot.title, spot]));
      const counts = new Map<string, number>();
      const wide = width >= 680;
      setBoxes((current) =>
        current.map((box) => {
          if (box.role === "stage") {
            const spot = spots.get(box.title);
            return spot ? { ...box, x: spot.x, y: spot.y, moved: true } : box;
          }
          if (box.role === "tool" && box.stageId) {
            const stage = current.find((item) => item.id === box.stageId);
            const spot = stage ? spots.get(stage.title) : undefined;
            if (!spot) return box;
            const n = counts.get(box.stageId) ?? 0;
            counts.set(box.stageId, n + 1);
            return {
              ...box,
              x: wide ? spot.x : Math.min(spot.x + 156, width - 172),
              y: wide ? spot.y + 78 + n * 72 : spot.y + (n % 3) * 64,
              moved: true,
            };
          }
          return box;
        }),
      );
      return;
    }
    const cols = width >= 560 ? 3 : 2;
    const colW = (width - 16) / cols;
    setBoxes((current) =>
      current.map((box, index) => ({
        ...box,
        x: 8 + (index % cols) * colW,
        y: 12 + Math.floor(index / cols) * Math.max(110, (height - 24) / Math.ceil(current.length / cols)),
        moved: true,
      })),
    );
  }

  function clearBoard() {
    const frame = frameRef.current;
    setBoxes(variant === "pipeline" ? makeStages(frame?.clientWidth ?? 360, frame?.clientHeight ?? 560) : []);
    setEdges([]);
    setSelected(null);
    setLinkFrom(null);
    setActiveStage(null);
    setDraft("");
    setReason("");
  }

  const summary =
    variant === "pipeline"
      ? toolCount
        ? `${toolCount} tools · ${edges.length} links`
        : "Tap a stage, then type the tool you want"
      : boxes.length
        ? `${boxes.length} boxes · ${edges.length} links`
        : "Add a box for each relation, then link them";

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex min-h-16 w-full items-center justify-between gap-3 rounded-2xl border border-line bg-soft px-4 py-3 text-left"
      >
        <span>
          <span className="block font-display text-base font-semibold">{title}</span>
          <span className="mt-0.5 block text-sm text-muted">{summary}. Opens full page.</span>
        </span>
        <Maximize2 className="size-5 shrink-0 text-pine" aria-hidden />
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex h-dvh flex-col overflow-hidden bg-paper" role="dialog" aria-modal="true" aria-label={title}>
          <div className="flex items-start gap-3 border-b border-line bg-card px-3 py-2">
            <div className="min-w-0 flex-1">
              <h2 className="font-display text-lg font-semibold leading-tight">{title}</h2>
              <p className="text-sm leading-snug text-muted">{help}</p>
            </div>
            <button
              type="button"
              className="flex size-12 shrink-0 items-center justify-center rounded-full bg-ink text-paper"
              onClick={() => setOpen(false)}
              aria-label="Close and return to the question"
            >
              <X className="size-5" />
            </button>
          </div>

          <div className="order-2 flex max-h-[38vh] shrink-0 flex-col gap-2 overflow-y-auto border-t border-line bg-card px-3 py-2">
            {variant === "pipeline" ? (
              <>
                <div className="flex gap-2 overflow-x-auto">
                  {STAGES.map((name) => {
                    const on = active?.title === name;
                    return (
                      <button
                        key={name}
                        type="button"
                        aria-pressed={on}
                        className={`min-h-11 shrink-0 rounded-full px-3 text-sm font-semibold ${on ? "bg-pine text-paper" : "border border-line bg-soft"}`}
                        onClick={() => ensureStage(name)}
                      >
                        {name}
                      </button>
                    );
                  })}
                </div>
                <form
                  className="flex gap-2"
                  onSubmit={(event) => {
                    event.preventDefault();
                    addTool();
                  }}
                >
                  <input
                    ref={nameRef}
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    placeholder={`Tool for ${active?.title ?? "a stage"}`}
                    className="min-h-12 min-w-0 flex-1 rounded-xl border border-line bg-paper px-3 text-base"
                  />
                  <button type="submit" className="inline-flex min-h-12 shrink-0 items-center gap-1 rounded-xl bg-pine px-3 text-sm font-semibold text-paper">
                    <Plus className="size-4" aria-hidden />
                    Add
                  </button>
                </form>
                <input
                  value={reason}
                  onChange={(event) => setReason(event.target.value)}
                  placeholder="One reason for this tool (optional)"
                  className="min-h-11 rounded-xl border border-line bg-paper px-3 text-base"
                />
                {selectedBox?.role === "tool" && !linking && (
                  <div className="grid gap-2">
                    <input
                      value={selectedBox.title}
                      onChange={(event) => updateSelected({ title: event.target.value })}
                      aria-label="Selected tool"
                      className="min-h-11 rounded-xl border border-line px-3 text-base"
                    />
                    <input
                      value={selectedBox.body}
                      onChange={(event) => updateSelected({ body: event.target.value })}
                      aria-label="Reason for the selected tool"
                      placeholder="Reason for the selected tool"
                      className="min-h-11 rounded-xl border border-line px-3 text-base"
                    />
                  </div>
                )}
              </>
            ) : (
              <div className="flex flex-col gap-2">
                <form
                  className="flex gap-2"
                  onSubmit={(event) => {
                    event.preventDefault();
                    const name = draft.trim();
                    if (!name) return;
                    addPreset(name);
                    setDraft("");
                  }}
                >
                  <input
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    placeholder="Box name, then Add"
                    aria-label="Box name"
                    className="min-h-12 min-w-0 flex-1 rounded-xl border border-line bg-paper px-3 text-base"
                  />
                  <button type="submit" className="inline-flex min-h-12 shrink-0 items-center gap-1 rounded-xl bg-pine px-3 text-sm font-semibold text-paper">
                    <Plus className="size-4" aria-hidden />
                    Add
                  </button>
                </form>
                <div className="flex gap-2 overflow-x-auto">
                {presets.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    className="min-h-11 shrink-0 rounded-full border border-line bg-soft px-3 text-sm font-semibold"
                    onClick={() => addPreset(preset)}
                  >
                    {preset}
                  </button>
                ))}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                aria-pressed={linking}
                className={`inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm font-semibold ${linking ? "bg-ink text-paper" : "border border-line bg-paper"}`}
                onClick={() => {
                  setLinking((value) => !value);
                  setLinkFrom(null);
                }}
              >
                <Link2 className="size-4" aria-hidden />
                {linking ? "Linking" : "Link"}
              </button>
              <button type="button" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-paper px-3 text-sm font-semibold" onClick={tidy}>
                <Rows3 className="size-4" aria-hidden /> Tidy
              </button>
              {model && (
                <button type="button" className="inline-flex min-h-11 items-center rounded-full border border-line bg-paper px-3 text-sm font-semibold" onClick={placeModel}>
                  Sample
                </button>
              )}
              <button type="button" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-paper px-3 text-sm font-semibold" onClick={clearBoard}>
                <RotateCcw className="size-4" aria-hidden /> Clear
              </button>
              {selectedBox && selectedBox.role !== "stage" && (
                <button type="button" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-paper px-3 text-sm font-semibold" onClick={() => removeBox(selectedBox.id)}>
                  <Trash2 className="size-4" aria-hidden /> Delete
                </button>
              )}
            </div>
            {linking && (
              <label className="flex flex-col gap-1 text-sm">
                <span className="font-semibold">{linkFrom ? "Now tap the box it points to." : "Tap the first box, then the next."}</span>
                {variant === "erd" ? (
                  <div className="grid gap-2">
                    <input value={verb} onChange={(event) => setVerb(event.target.value)} placeholder="Relationship name (optional)" className="min-h-11 min-w-0 rounded-xl border border-line px-3" />
                    <CardSelect value={card} onChange={setCard} label="Cardinality of the next arrow" />
                  </div>
                ) : (
                  <input value={edgeLabel} onChange={(event) => setEdgeLabel(event.target.value)} placeholder="Arrow label" className="min-h-11 rounded-xl border border-line px-3" />
                )}
              </label>
            )}
            {variant === "erd" && selectedBox && !linking && (
              <div className="grid gap-2">
                <input
                  value={selectedBox.title}
                  onChange={(event) => updateSelected({ title: event.target.value })}
                  aria-label="Box title"
                  className="min-h-11 rounded-xl border border-line px-3 text-base"
                />
                <textarea
                  value={selectedBox.body}
                  onChange={(event) => updateSelected({ body: event.target.value })}
                  rows={3}
                  placeholder={"Keys, one per line. * primary, # foreign"}
                  className="w-full rounded-xl border border-line px-3 py-2 font-mono text-sm"
                />
              </div>
            )}
            {edges.length > 0 && (
              <details className="text-sm">
                <summary className="min-h-11 cursor-pointer font-semibold">Arrows ({edges.length})</summary>
                <ul className="flex flex-col gap-2 pb-1">
                  {edges.map((edge) => {
                    const from = boxes.find((box) => box.id === edge.from)?.title ?? "?";
                    const to = boxes.find((box) => box.id === edge.to)?.title ?? "?";
                    const setLabel = (label: string) => setEdges((current) => current.map((item) => (item.id === edge.id ? { ...item, label } : item)));
                    const remove = (
                      <button type="button" className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-line" aria-label="Delete arrow" onClick={() => setEdges((current) => current.filter((item) => item.id !== edge.id))}>
                        <Trash2 className="size-4" />
                      </button>
                    );
                    if (variant === "erd") {
                      const parts = splitLabel(edge.label);
                      return (
                        <li key={edge.id} className="flex flex-col gap-1 border-b border-line pb-2">
                          <span className="truncate font-semibold">
                            {from} → {to}
                          </span>
                          <div className="flex items-center gap-2">
                            <input
                              value={parts.verb}
                              onChange={(event) => setLabel(joinLabel(event.target.value, parts.card))}
                              placeholder="Relationship name"
                              aria-label={`Relationship name ${from} to ${to}`}
                              className="min-h-11 min-w-0 flex-1 rounded-xl border border-line px-2"
                            />
                            {remove}
                          </div>
                          <CardSelect value={parts.card} onChange={(c) => setLabel(joinLabel(parts.verb, c))} label={`Cardinality ${from} to ${to}`} />
                        </li>
                      );
                    }
                    return (
                      <li key={edge.id} className="flex items-center gap-2">
                        <span className="min-w-0 flex-1 truncate">
                          {from} → {to}
                        </span>
                        <input
                          value={edge.label}
                          onChange={(event) =>
                            setEdges((current) => current.map((item) => (item.id === edge.id ? { ...item, label: event.target.value } : item)))
                          }
                          aria-label={`Label ${from} to ${to}`}
                          className="min-h-11 w-28 rounded-xl border border-line px-2"
                        />
                        <button type="button" className="flex size-11 items-center justify-center rounded-xl border border-line" aria-label="Delete arrow" onClick={() => setEdges((current) => current.filter((item) => item.id !== edge.id))}>
                          <Trash2 className="size-4" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </details>
            )}
          </div>

          <div ref={frameRef} className="relative order-1 min-h-0 flex-1 overflow-auto overscroll-contain bg-soft">
            <div className="relative min-h-[40rem] w-full">
            <svg className="pointer-events-none absolute inset-0 h-full w-full">
              <defs>
                <marker id={`${storageKey}-arrow`} markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                  <path d="M0,0 L8,4 L0,8 Z" className="fill-pine" />
                </marker>
              </defs>
              {edges.map((edge) => {
                const from = boxes.find((box) => box.id === edge.from);
                const to = boxes.find((box) => box.id === edge.to);
                if (!from || !to) return null;
                const a = anchor(edge.from, from);
                const b = anchor(edge.to, to);
                return (
                  <g key={edge.id}>
                    <line
                      ref={(node) => {
                        if (node) lineEls.current.set(edge.id, node);
                        else lineEls.current.delete(edge.id);
                      }}
                      x1={a.x}
                      y1={a.y}
                      x2={b.x}
                      y2={b.y}
                      className="stroke-pine"
                      strokeWidth="2"
                      markerEnd={`url(#${storageKey}-arrow)`}
                    />
                    <text
                      ref={(node) => {
                        if (node) labelEls.current.set(edge.id, node);
                        else labelEls.current.delete(edge.id);
                      }}
                      x={(a.x + b.x) / 2}
                      y={(a.y + b.y) / 2 - 8}
                      textAnchor="middle"
                      className="fill-ink text-xs font-semibold"
                    >
                      {edge.label}
                    </text>
                  </g>
                );
              })}
            </svg>
            {boxes.map((box) => {
              const stageName = box.stageId ? boxes.find((item) => item.id === box.stageId)?.title : "";
              const isStage = box.role === "stage";
              return (
                <div
                  key={box.id}
                  ref={(node) => {
                    if (node) boxEls.current.set(box.id, node);
                    else boxEls.current.delete(box.id);
                  }}
                  style={{ transform: `translate3d(${box.x}px, ${box.y}px, 0)` }}
                  className={`draw-box absolute top-0 left-0 cursor-grab rounded-xl border px-3 py-2 shadow-sm active:cursor-grabbing ${
                    isStage ? "w-36 bg-pine-soft" : box.role === "tool" ? "w-40 bg-card" : "w-44 bg-card"
                  } ${selected === box.id || active?.id === box.id && isStage ? "border-pine ring-2 ring-pine/30" : "border-line"} ${
                    linkFrom === box.id ? "border-amber ring-2 ring-amber/40" : ""
                  }`}
                  onPointerDown={(event) => onBoxPointerDown(event, box.id)}
                >
                  {isStage ? (
                    <p className="flex items-center justify-between gap-1 text-sm font-bold">
                      {box.title}
                      <Plus className="size-4 shrink-0 text-pine" aria-hidden />
                    </p>
                  ) : (
                    <>
                      {stageName && <p className="text-xs font-semibold uppercase tracking-wide text-pine">{stageName}</p>}
                      <p className="text-sm font-bold leading-snug">{box.title}</p>
                      {box.body && <p className="mt-1 whitespace-pre-line font-mono text-xs leading-snug text-muted">{box.body}</p>}
                    </>
                  )}
                </div>
              );
            })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
