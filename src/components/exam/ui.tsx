import { useEffect, useId, useState, type ReactNode } from "react";
import { BookOpen, ChevronDown, Eye, EyeOff, Lightbulb, X } from "lucide-react";
import { useExporting } from "./export-context";

export function Marks({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex shrink-0 items-center rounded-full bg-pine-soft px-2.5 py-1 text-xs font-semibold text-pine">
      {children}
    </span>
  );
}

export function Section({
  id,
  kicker,
  title,
  marks,
  children,
}: {
  id: string;
  kicker: string;
  title: string;
  marks: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-52 border-t border-line py-8" data-x="section" data-title={`${kicker}: ${title}`} data-marks={marks}>
      <div className="mb-5 flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-pine">{kicker}</p>
          <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">{title}</h2>
        </div>
        <Marks>{marks}</Marks>
      </div>
      <div className="flex flex-col gap-5">{children}</div>
    </section>
  );
}

export function Part({
  id,
  label,
  marks,
  children,
}: {
  id: string;
  label: string;
  marks?: string;
  children: ReactNode;
}) {
  return (
    <article id={id} className="scroll-mt-52 rounded-2xl border border-line bg-card p-4 shadow-sm sm:p-5" data-x="part" data-title={label} data-marks={marks ?? ""}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h3 className="font-display text-lg font-semibold text-ink">{label}</h3>
        {marks ? <Marks>{marks}</Marks> : null}
      </div>
      <div className="flex flex-col gap-3">{children}</div>
    </article>
  );
}

export function Prompt({ children }: { children: ReactNode }) {
  return (
    <div className="text-base leading-relaxed text-ink" data-x="prompt">
      {children}
    </div>
  );
}

export function Hint({ children }: { children: ReactNode }) {
  return useExporting() ? null : <HintLive>{children}</HintLive>;
}

function HintLive({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="overflow-hidden rounded-xl border border-amber/30 bg-amber-soft">
      <button
        type="button"
        className="flex min-h-11 w-full items-center justify-between gap-3 px-3 py-2 text-left"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="flex items-center gap-2 text-sm font-semibold text-amber">
          <Lightbulb className="size-4" aria-hidden />
          How to solve this
        </span>
        <ChevronDown className={`size-4 text-amber transition ${open ? "rotate-180" : ""}`} aria-hidden />
      </button>
      {open && <div className="border-t border-amber/20 px-3 py-3 text-sm leading-relaxed text-ink">{children}</div>}
    </div>
  );
}

export function Reveal({ title = "Model answer", children }: { title?: string; children: ReactNode }) {
  if (useExporting()) return <div data-x="model">{children}</div>;
  return <RevealLive title={title}>{children}</RevealLive>;
}

function RevealLive({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="overflow-hidden rounded-xl border border-pine/25 bg-pine-soft/60">
      <button
        type="button"
        className="flex min-h-11 w-full items-center justify-between gap-3 px-3 py-2 text-left"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="flex items-center gap-2 text-sm font-semibold text-pine">
          {open ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
          {open ? "Hide answer" : title}
        </span>
        <ChevronDown className={`size-4 text-pine transition ${open ? "rotate-180" : ""}`} aria-hidden />
      </button>
      {open && <div className="border-t border-pine/15 bg-card px-3 py-3 text-sm leading-relaxed text-ink">{children}</div>}
    </div>
  );
}

export function Bullet({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-1.5 pl-5">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

export function FormulaGrid({ items }: { items: { name: string; eq: string }[] }) {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {items.map((item) => (
        <div key={item.name} className="rounded-xl border border-line bg-soft px-3 py-2">
          <div className="text-xs font-semibold uppercase tracking-wide text-muted">{item.name}</div>
          <div className="mt-1 font-mono text-sm text-ink">{item.eq}</div>
        </div>
      ))}
    </div>
  );
}

export function Mono({ children }: { children: string }) {
  return (
    <pre className="overflow-x-auto rounded-xl bg-ink px-3 py-3 font-mono text-xs leading-relaxed text-paper">
      {children}
    </pre>
  );
}

export function Callout({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-xl border border-line bg-soft px-3 py-3 text-sm leading-relaxed text-ink" data-x="callout">
      {children}
    </div>
  );
}

export type DataColumn = { key: string; label: string };
export type DataRow = Record<string, string | number>;

export function DatasetButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="fixed bottom-4 left-1/2 z-30 flex min-h-12 -translate-x-1/2 items-center gap-2 rounded-full border border-ink bg-ink px-5 text-sm font-semibold text-paper shadow-lg"
    >
      <BookOpen className="size-4" aria-hidden />
      {label}
    </button>
  );
}

export function DatasetSheet({
  open,
  onClose,
  title,
  note,
  columns,
  rows,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  note: string;
  columns: DataColumn[];
  rows: DataRow[];
}) {
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-ink/40" onClick={onClose} role="presentation">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="flex max-h-[88vh] w-full max-w-5xl flex-col rounded-t-3xl border border-line bg-card shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-line px-4 py-3">
          <div>
            <h2 id={titleId} className="font-display text-xl font-semibold">
              {title}
            </h2>
            <p className="text-sm text-muted">{note}</p>
          </div>
          <button type="button" className="flex size-11 items-center justify-center rounded-full bg-soft" onClick={onClose} aria-label="Close table">
            <X className="size-5" />
          </button>
        </div>
        <div className="overflow-auto px-3 py-3">
          <div className="flex flex-col gap-2 md:hidden">
            {rows.map((row, index) => (
              <article key={index} className="rounded-xl border border-line bg-soft p-3">
                <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-pine">Row {index + 1}</p>
                <dl className="grid grid-cols-2 gap-x-3 gap-y-1">
                  {columns.map((column) => (
                    <div key={column.key}>
                      <dt className="text-xs text-muted">{column.label}</dt>
                      <dd className="text-sm font-semibold">{row[column.key]}</dd>
                    </div>
                  ))}
                </dl>
              </article>
            ))}
          </div>
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[52rem] border-collapse text-left text-sm">
              <thead>
                <tr>
                  {columns.map((column) => (
                    <th key={column.key} className="sticky top-0 border-b border-line bg-soft px-2 py-2 font-semibold">
                      {column.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, index) => (
                  <tr key={index} className="odd:bg-paper/40">
                    {columns.map((column) => (
                      <td key={column.key} className="border-b border-line px-2 py-2 whitespace-nowrap">
                        {row[column.key]}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
