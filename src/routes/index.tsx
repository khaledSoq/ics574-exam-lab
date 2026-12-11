import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { CityLoopExam } from "@/components/exam/cityloop";
import { MedChainExam } from "@/components/exam/medchain";
import { DatasetButton, DatasetSheet } from "@/components/exam/ui";
import { cityColumns, cityRows, medColumns, medRows } from "@/data/exams";

export const Route = createFileRoute("/")({ component: Home });

const jumps = [
  { id: "q1", label: "Q1 Data" },
  { id: "q2", label: "Q2 Model" },
  { id: "q3", label: "Q3 Pipeline" },
  { id: "q4", label: "Q4 Calculate" },
];

function Home() {
  const [exam, setExam] = useState<"city" | "med">("city");
  const [tableOpen, setTableOpen] = useState(false);

  useEffect(() => {
    const sync = () => setExam(window.location.hash === "#medchain" ? "med" : "city");
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  function choose(next: "city" | "med") {
    setExam(next);
    setTableOpen(false);
    window.history.replaceState(null, "", next === "med" ? "#medchain" : "#cityloop");
  }

  const prefix = exam === "city" ? "cl" : "med";

  return (
    <main className="mx-auto min-h-screen max-w-3xl px-4 pb-28 pt-4">
      <header className="sticky top-0 z-20 -mx-4 border-b border-line bg-paper/95 px-4 py-3 backdrop-blur-sm">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-pine">ICS 574</p>
            <h1 className="font-display text-2xl font-semibold tracking-tight">Exam lab</h1>
          </div>
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <button type="button" className={tabClass(exam === "city")} onClick={() => choose("city")}>
            Doctor’s paper
            <span className="block text-xs font-normal">CityLoop</span>
          </button>
          <button type="button" className={tabClass(exam === "med")} onClick={() => choose("med")}>
            Mock paper
            <span className="block text-xs font-normal">MedChain</span>
          </button>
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
        Two papers, one method. Open a hint before you write. Open the model answer when you want to mark it. Notes stay in this browser, so the link is safe to share.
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

      {exam === "city" ? <CityLoopExam /> : <MedChainExam />}

      <footer className="mt-8 text-sm text-muted">
        Hints follow the scenario playbook. Model answers follow the worked CityLoop paper and the MedChain mock key. Report calculations to four decimal places.
      </footer>

      <DatasetButton onClick={() => setTableOpen(true)} label={exam === "city" ? "Table 1 · CityLoop" : "Table 1 · MedChain"} />
      <DatasetSheet
        open={tableOpen}
        onClose={() => setTableOpen(false)}
        title={exam === "city" ? "Table 1 · CityLoop collections" : "Table 1 · MedChain dispatches"}
        note={exam === "city" ? "16 material rows. Rejected 1 means the depot refused the load." : "8 batch rows. Spoiled 1 means the dock rejected the batch."}
        columns={exam === "city" ? cityColumns : medColumns}
        rows={exam === "city" ? cityRows : medRows}
      />
    </main>
  );
}

function tabClass(active: boolean) {
  return `min-h-14 rounded-2xl px-3 py-2 text-left text-sm font-semibold ${active ? "bg-ink text-paper" : "border border-line bg-card text-ink"}`;
}

function anchors(exam: "city" | "med") {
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
