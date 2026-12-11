import { Check, Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { readSaved, useExporting } from "./export-context";
import { usePersist } from "./persist";

export function Notes({ storageKey, placeholder }: { storageKey: string; placeholder: string }) {
  if (useExporting()) {
    const text = readSaved(storageKey, "").trim();
    return <div data-x="answer" data-answered={text ? "1" : "0"} data-text={text} />;
  }
  return <NotesLive storageKey={storageKey} placeholder={placeholder} />;
}

function NotesLive({ storageKey, placeholder }: { storageKey: string; placeholder: string }) {
  const [text, setText] = usePersist(storageKey, "");
  return (
    <label className="block text-sm font-semibold">
      Your answer (saved on this device only)
      <textarea
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder={placeholder}
        rows={5}
        className="mt-1 w-full rounded-xl border border-line bg-card px-3 py-2 font-normal"
      />
    </label>
  );
}

export type CellExpect = { value: string; mode?: "num" | "set" | "seq" | "text" };

export type PracticeColumn = { key: string; label: string };
export type PracticeRow = {
  key: string;
  label: string;
  cells: Record<string, CellExpect | null>;
};

function normalText(value: string) {
  return value
    .toLowerCase()
    .replace(/[−–—]/g, "-")
    .replace(/\s+/g, " ")
    .trim();
}

export function matches(input: string, expect: CellExpect) {
  const raw = input.trim();
  if (!raw) return false;
  const mode = expect.mode ?? "text";
  if (mode === "num") {
    const got = Number(raw.replace(/[−–—]/g, "-").replace(/,/g, ""));
    const want = Number(expect.value.replace(/[−–—]/g, "-"));
    return Number.isFinite(got) && Number.isFinite(want) && Math.abs(got - want) <= 0.0008;
  }
  if (mode === "set") {
    const read = (value: string) =>
      (value.match(/-?\d+(?:\.\d+)?/g) ?? [])
        .map((part) => String(Number(part)))
        .sort((a, b) => Number(a) - Number(b))
        .join(",");
    return read(raw) === read(expect.value) && read(raw).length > 0;
  }
  if (mode === "seq") {
    const read = (value: string) => (value.match(/-?\d+(?:\.\d+)?/g) ?? []).join(",");
    return read(raw) === read(expect.value) && read(raw).length > 0;
  }
  const options = expect.value.split("|").map(normalText);
  return options.includes(normalText(raw));
}

export function PracticeTable({
  storageKey,
  columns,
  rows,
  caption,
}: {
  storageKey: string;
  columns: PracticeColumn[];
  rows: PracticeRow[];
  caption?: string;
}) {
  const [values, setValues] = usePersist<Record<string, string>>(storageKey, {});
  const [checked, setChecked] = useState(false);

  function setCell(row: string, column: string, value: string) {
    setChecked(false);
    setValues((current) => ({ ...current, [`${row}.${column}`]: value }));
  }

  let correct = 0;
  let total = 0;
  for (const row of rows) {
    for (const column of columns) {
      const expect = row.cells[column.key];
      if (!expect) continue;
      total += 1;
      if (matches(values[`${row.key}.${column.key}`] ?? "", expect)) correct += 1;
    }
  }

  return (
    <div className="flex flex-col gap-2">
      {caption && <p className="text-sm text-muted">{caption}</p>}
      <div className="overflow-x-auto rounded-xl border border-line">
        <table className="w-full min-w-[36rem] border-collapse text-left text-sm">
          <thead>
            <tr className="bg-soft">
              <th className="px-2 py-2 font-semibold"> </th>
              {columns.map((column) => (
                <th key={column.key} className="px-2 py-2 font-semibold">
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.key} className="border-t border-line">
                <th className="px-2 py-2 text-left font-semibold whitespace-nowrap">{row.label}</th>
                {columns.map((column) => {
                  const expect = row.cells[column.key];
                  const id = `${row.key}.${column.key}`;
                  if (!expect) {
                    return (
                      <td key={column.key} className="px-2 py-2 text-muted">
                        —
                      </td>
                    );
                  }
                  const ok = checked && matches(values[id] ?? "", expect);
                  const bad = checked && (values[id] ?? "").trim() !== "" && !ok;
                  const empty = checked && (values[id] ?? "").trim() === "";
                  return (
                    <td key={column.key} className="px-2 py-2">
                      <input
                        value={values[id] ?? ""}
                        onChange={(event) => setCell(row.key, column.key, event.target.value)}
                        aria-label={`${row.label} ${column.label}`}
                        className={`min-h-11 w-full min-w-24 rounded-lg border px-2 ${
                          ok ? "border-pine bg-pine-soft" : bad || empty ? "border-amber bg-amber-soft" : "border-line bg-card"
                        }`}
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-pine px-4 text-sm font-semibold text-paper"
          onClick={() => setChecked(true)}
        >
          <Check className="size-4" aria-hidden /> Check my numbers
        </button>
        {checked && (
          <p className="text-sm font-semibold">
            {correct} / {total} match the model (4 d.p., small rounding allowed).
          </p>
        )}
      </div>
    </div>
  );
}

export function num(value: string): CellExpect {
  return { value, mode: "num" };
}

export function setOf(value: string): CellExpect {
  return { value, mode: "set" };
}

export function seq(value: string): CellExpect {
  return { value, mode: "seq" };
}

export function text(value: string): CellExpect {
  return { value, mode: "text" };
}

export type FormulaStep = {
  key: string;
  group?: string;
  eq: string;
  expect: CellExpect;
  placeholder?: string;
  /** The worked line for this one step, shown under its box on request. */
  work?: string;
};

/** A hidden worked line under one answer box. */
function StepWorking({ step }: { step: FormulaStep }) {
  const [open, setOpen] = useState(false);
  const fallback = `Answer: ${step.expect.value.split("|")[0]}`;
  return (
    <div className="px-1">
      <button
        type="button"
        aria-expanded={open}
        className="inline-flex min-h-9 items-center gap-1.5 text-sm font-semibold text-pine"
        onClick={() => setOpen((v) => !v)}
      >
        {open ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
        {open ? "Hide working" : "Show working"}
      </button>
      {open && (
        <p className="mt-1 rounded-xl bg-pine-soft px-3 py-2 text-sm leading-relaxed" data-step-work data-expect={step.expect.value} data-mode={step.expect.mode ?? "text"}>
          {step.work ?? fallback}
        </p>
      )}
    </div>
  );
}

export function FormulaRun({ storageKey, steps }: { storageKey: string; steps: FormulaStep[] }) {
  if (useExporting()) {
    const saved = readSaved<Record<string, string>>(`${storageKey}-steps`, {});
    const answered = steps.some((step) => (saved[step.key] ?? "").trim() !== "");
    return (
      <div data-x="steps" data-answered={answered ? "1" : "0"}>
        {steps.map((step) => {
          const got = (saved[step.key] ?? "").trim();
          return (
            <div
              key={step.key}
              data-x="step"
              data-group={step.group ?? ""}
              data-eq={step.eq}
              data-got={got}
              data-want={step.expect.value.split("|")[0]}
              data-ok={got ? (matches(got, step.expect) ? "1" : "0") : ""}
            />
          );
        })}
      </div>
    );
  }
  return <FormulaRunLive storageKey={storageKey} steps={steps} />;
}

function FormulaRunLive({ storageKey, steps }: { storageKey: string; steps: FormulaStep[] }) {
  const [values, setValues] = usePersist<Record<string, string>>(`${storageKey}-steps`, {});
  const [checked, setChecked] = useState(false);

  let correct = 0;
  for (const step of steps) {
    if (matches(values[step.key] ?? "", step.expect)) correct += 1;
  }

  return (
    <div className="flex flex-col gap-3">
      {steps.map((step, index) => {
        const showGroup = Boolean(step.group) && step.group !== steps[index - 1]?.group;
        const raw = values[step.key] ?? "";
        const ok = checked && matches(raw, step.expect);
        const bad = checked && raw.trim() !== "" && !ok;
        const empty = checked && raw.trim() === "";
        const numeric = (step.expect.mode ?? "text") === "num";
        return (
          <div key={step.key} className="flex flex-col gap-2">
            {showGroup && <h4 className="pt-1 font-display text-base font-semibold text-ink">{step.group}</h4>}
            <label className="block rounded-xl border border-line bg-soft px-3 py-3">
              <span className="block font-mono text-sm leading-relaxed text-ink">{step.eq}</span>
              <input
                value={raw}
                onChange={(event) => {
                  setChecked(false);
                  const next = event.target.value;
                  setValues((current) => ({ ...current, [step.key]: next }));
                }}
                inputMode={numeric ? "decimal" : "text"}
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                placeholder={step.placeholder ?? "Your answer"}
                aria-label={step.eq}
                className={`mt-2 min-h-12 w-full rounded-xl border bg-card px-3 text-base font-normal ${
                  ok ? "border-pine bg-pine-soft" : bad || empty ? "border-amber bg-amber-soft" : "border-line"
                }`}
              />
            </label>
            <StepWorking step={step} />
          </div>
        );
      })}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-pine px-4 text-sm font-semibold text-paper"
          onClick={() => setChecked(true)}
        >
          <Check className="size-4" aria-hidden /> Check this part
        </button>
        {checked && (
          <p className="text-sm font-semibold">
            {correct} / {steps.length} match the model (4 d.p., small rounding allowed).
          </p>
        )}
      </div>
    </div>
  );
}
