import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { CityLoopExam } from "@/components/exam/cityloop";
import { MedChainExam } from "@/components/exam/medchain";
import { ExportBar } from "@/components/exam/export-file";
import { PracticePaper } from "@/components/exam/paper";
import { DatasetButton, DatasetSheet, type DataColumn, type DataRow } from "@/components/exam/ui";
import { cityColumns, cityRows, medColumns, medRows } from "@/data/exams";
import { carePaper, freshPaper } from "@/data/practice-papers";
import { careColumns, careRows, freshColumns, freshRows } from "@/data/practice-tables";

export const Route = createFileRoute("/")({ component: Home });

type Exam = "city" | "med" | "fresh" | "care";

const papers: Record<
  Exam,
  { hash: string; prefix: string; kind: string; name: string; table: string; title: string; note: string; columns: DataColumn[]; rows: DataRow[] }
> = {
  city: {
    hash: "cityloop",
    prefix: "cl",
    kind: "Doctor’s paper",
    name: "CityLoop",
    table: "Table 1 · CityLoop",
    title: "Table 1 · CityLoop collections",
    note: "16 material rows. Rejected 1 means the depot refused the load.",
    columns: cityColumns,
    rows: cityRows,
  },
  med: {
    hash: "medchain",
    prefix: "med",
    kind: "Mock paper",
    name: "MedChain",
    table: "Table 1 · MedChain",
    title: "Table 1 · MedChain dispatches",
    note: "8 batch rows. Spoiled 1 means the dock rejected the batch.",
    columns: medColumns,
    rows: medRows,
  },
  fresh: {
    hash: "freshcart",
    prefix: "fc",
    kind: "Practice 1",
    name: "FreshCart",
    table: "Table 1 · FreshCart",
    title: "Table 1 · FreshCart grocery orders",
    note: "16 product rows from 8 orders. Returned 1 means the customer sent the product back.",
    columns: freshColumns,
    rows: freshRows,
  },
  care: {
    hash: "carelab",
    prefix: "cr",
    kind: "Practice 2",
    name: "CareLab",
    table: "Table 1 · CareLab",
    title: "Table 1 · CareLab clinic samples",
    note: "16 test rows from 8 visits. Invalid 1 means the lab could not test the sample.",
    columns: careColumns,
    rows: careRows,
  },
};

const order: Exam[] = ["city", "med", "fresh", "care"];

/** Which paper a hash belongs to: its own name (#medchain) or a question anchor (#med-q2). */
function examFromHash(hash: string): Exam | null {
  const h = hash.replace(/^#/, "");
  for (const key of order) {
    const p = papers[key];
    if (h === p.hash || h.startsWith(`${p.prefix}-`)) return key;
  }
  return null;
}

const jumps = [
  { id: "q1", label: "Q1 Data" },
  { id: "q2", label: "Q2 Model" },
  { id: "q3", label: "Q3 Pipeline" },
  { id: "q4", label: "Q4 Calculate" },
];

function Home() {
  const [exam, setExam] = useState<Exam>("city");
  const [tableOpen, setTableOpen] = useState(false);

  useEffect(() => {
    const sync = () => {
      const found = examFromHash(window.location.hash);
      if (found) setExam(found);
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  function choose(next: Exam) {
    setExam(next);
    setTableOpen(false);
    window.history.replaceState(null, "", `#${papers[next].hash}`);
  }

  const paper = papers[exam];
  const prefix = paper.prefix;

  return (
    <main className="mx-auto min-h-screen max-w-3xl px-4 pb-28 pt-4">
      <header className="sticky top-0 z-20 -mx-4 border-b border-line bg-paper/95 px-4 py-3 backdrop-blur-sm">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-pine">ICS 574</p>
            <h1 className="font-display text-2xl font-semibold tracking-tight">Exam lab</h1>
          </div>
        </div>
        <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
          {order.map((key) => (
            <button key={key} type="button" className={tabClass(exam === key)} onClick={() => choose(key)}>
              {papers[key].kind}
              <span className="block text-xs font-normal">{papers[key].name}</span>
            </button>
          ))}
        </div>
        <nav className="mt-2 flex gap-2 overflow-x-auto" aria-label="Questions">
          {jumps.map((jump) => (
            <a key={jump.id} href={`#${prefix}-${jump.id}`} className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-line bg-card px-3 text-sm font-semibold">
              {jump.label}
            </a>
          ))}
        </nav>
      </header>

      <p className="mt-4 text-sm text-muted">
        Four papers, one method. CityLoop is the doctor’s paper, MedChain is the mock, and FreshCart and CareLab are new practice papers. Every Question 4 has Options A to L, one for each model in the slides. Open a hint before you write. Open the model answer when you want to mark it. Notes stay in this browser, so the link is safe to share. Save my answers puts all four papers in one file you can upload to Claude for a review.
      </p>

      <section className="mt-5 rounded-2xl border border-line bg-card p-4">
        <h2 className="font-display text-lg font-semibold">Read the paper in three minutes</h2>
        <p className="mt-1 text-sm text-muted">Underline these four anchors before you answer. Every ICS 574 paper changes the story and keeps the questions.</p>
        <dl className="mt-3 grid gap-2 sm:grid-cols-2">
          {anchors(exam).map((item) => (
            <div key={item.label} className="rounded-xl bg-soft px-3 py-2">
              <dt className="text-xs font-semibold uppercase tracking-wide text-muted">{item.label}</dt>
              <dd className="text-sm font-semibold">{item.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <ExportBar />

      {exam === "city" && <CityLoopExam />}
      {exam === "med" && <MedChainExam />}
      {exam === "fresh" && <PracticePaper content={freshPaper} />}
      {exam === "care" && <PracticePaper content={carePaper} />}

      <ExportBar />

      <footer className="mt-8 text-sm text-muted">
        Hints follow the scenario playbook. CityLoop answers follow the doctor’s worked paper. Every Question 4 number is computed from the table and checked independently. Report calculations to four decimal places.
      </footer>

      <DatasetButton onClick={() => setTableOpen(true)} label={paper.table} />
      <DatasetSheet open={tableOpen} onClose={() => setTableOpen(false)} title={paper.title} note={paper.note} columns={paper.columns} rows={paper.rows} />
    </main>
  );
}

function tabClass(active: boolean) {
  return `min-h-14 shrink-0 rounded-2xl px-3 py-2 text-left text-sm font-semibold sm:flex-1 ${active ? "bg-ink text-paper" : "border border-line bg-card text-ink"}`;
}

function anchors(exam: Exam) {
  if (exam === "fresh") {
    return [
      { label: "Aim", value: "Fewer returned products" },
      { label: "Main event", value: "Order (repeats across rows)" },
      { label: "Repeating child", value: "Product code" },
      { label: "Outcome and score", value: "Returned, and TempExposure" },
    ];
  }
  if (exam === "care") {
    return [
      { label: "Aim", value: "Fewer invalid samples" },
      { label: "Main event", value: "Visit (repeats across rows)" },
      { label: "Repeating child", value: "Test code" },
      { label: "Outcome and score", value: "Invalid, and DelayScore" },
    ];
  }
  if (exam === "city") {
    return [
      { label: "Aim", value: "Fewer rejected materials" },
      { label: "Main event", value: "Collection (repeats across rows)" },
      { label: "Repeating child", value: "Material code" },
      { label: "Outcome and score", value: "Rejected, and moisture index" },
    ];
  }
  return [
    { label: "Aim", value: "Less spoiled batch weight" },
    { label: "Main event", value: "Shipment (repeats across rows)" },
    { label: "Repeating child", value: "Drug code" },
    { label: "Outcome and score", value: "Spoiled, and thermal risk" },
  ];
}
