import { useState, type ReactNode } from "react";
import { cityExtra, medExtra } from "@/data/q4";
import { cityRaw, medRaw } from "@/data/exams";
import { optA, optB, optC, optD, optE, optF } from "@/lib/q4";
import { useExporting } from "./export-context";
import { LETTERS, MODEL_NAMES, OptionTabs, OptionView, type Letter, type Q4Option } from "./options";
import { FormulaRun, Notes, num, seq, setOf, text, type FormulaStep } from "./practice";
import { Bullet, Callout, Hint, Part, Prompt } from "./ui";

function pick(list: Q4Option[], letter: Letter) {
  const found = list.find((o) => o.letter === letter);
  return found ? <OptionView key={letter} option={found} /> : null;
}

/** In the answers file every option is written out; the file keeps the ones with answers. */
function Options({ show, render }: { show: Letter; render: (letter: Letter) => ReactNode }) {
  if (!useExporting()) return <>{render(show)}</>;
  return (
    <>
      {LETTERS.map((letter) => (
        <div key={letter} data-x="option" data-title={`Option ${letter}: ${MODEL_NAMES[letter]}`}>
          {render(letter)}
        </div>
      ))}
    </>
  );
}

/** Question 4 for a paper whose options all come from the engine. */
export function PaperCalculations({ options, note }: { options: Q4Option[]; note: string }) {
  const [option, setOption] = useState<Letter>("A");
  return (
    <div className="flex flex-col gap-4">
      <Callout>{note}</Callout>
      <OptionTabs value={option} onChange={setOption} />
      <Options show={option} render={(letter) => pick(options, letter)} />
    </div>
  );
}

/**
 * Worked lines for the hand-built options. The engine reruns the same calculation from the
 * table, so each box's working comes from code while the doctor's wording and answers stay as written.
 */
function works(option: Q4Option): Record<string, string> {
  const out: Record<string, string> = {};
  for (const p of option.parts) for (const s of p.steps) out[`${p.id}:${s.key}`] = s.work;
  return out;
}
function pickWork(map: Record<string, string>, key: string) {
  const hit = Object.keys(map).find((k) => k.endsWith(`:${key}`));
  return hit ? map[hit] : undefined;
}

const cityLab = { 1: "rejected", 0: "accepted" };
const medLab = { 1: "spoiled", 0: "accepted" };
const cityAOpt = optA({ record: "the first material record for C201", recordShort: "C201, first row (Paper)", scoreName: "MoistureIndex", yName: "Rejected", score: 8, y: 1, w: 0.4, b: -0.1, eta: 0.2, labels: cityLab }, "w");
const cityA = works(cityAOpt);
const cityBOpt = optB({ scoreName: "MoistureIndex", values: cityRaw.slice(0, 8).map((r) => Number(r[11])), m1: 1, m2: 5 }, "w");
const cityB = works(cityBOpt);
const medAOpt = optA({ record: "Obs 1", recordShort: "Obs 1 (S501, Vaccine)", scoreName: "ThermalRiskScore", yName: "Spoiled", score: 8.2, y: 1, w: 0.4, b: -0.1, eta: 0.25, labels: medLab }, "w");
const medA = works(medAOpt);
const medCOpt = optC({ record: "Obs 1", x1Desc: "BatchWeight_kg / 1000", x2Desc: "ThermalRiskScore / 10", x1: 0.18, x2: 0.82, y: 1, w1: 0.2, w2: 0.5, bh: 0.1, w3: 0.7, bo: -0.1, eta: 0.5 }, "w");
const medC = works(medCOpt);
const medDOpt = optD({ x: medRaw.map((r) => Number(r[12])), y: medRaw.map((r) => Number(r[11])), xName: "ThermalRiskScore", yName: "BatchWeight_kg", x0: 5, obs: 1 }, "w");
const medD = works(medDOpt);
const medEOpt = optE({ rows: medRaw, yIdx: 13, yName: "Spoiled", features: [["DrugCategory", 10], ["FleetType", 8]] }, "w");
const medE = works(medEOpt);
const medFOpt = optF({ x1Desc: "BatchWeight_kg / 1000", x2Desc: "ThermalRiskScore / 10", pos: "Spoiled", neg: "Accepted", w: [1.2, 4.5], b: -2.8, obs: [{ n: 3, x1: 0.41, x2: 0.65, y: 1 }, { n: 7, x1: 0.33, x2: 0.48, y: -1 }] }, "w");
const medF = works(medFOpt);
const medBOpt = optB({ scoreName: "ThermalRiskScore", values: [8.2, 2.4, 6.5, 1.8, 7.6, 3.1, 4.8, 8.8], m1: 2.5, m2: 7.5 }, "w");
/** The same method hints every paper's generated option shows for this part. */
function hintOf(option: Q4Option, suffix: string) {
  return option.parts.find((p) => p.id.endsWith(suffix))?.hint ?? [];
}
const join = (...parts: (string | undefined)[]) => parts.filter(Boolean).join(". ");

const logisticEq = {
  z: "z = w·x + b",
  p: "p = 1 / [1 + e^(−(w·x + b))]",
  d: "δ = p − y",
  w: "w(new) = w(old) − η·δ·x",
  b: "b(new) = b(old) − η·δ",
} as const;

function epochSteps(
  prefix: string,
  rows: { z: string; p: string; d: string; w: string; b: string }[],
  startAt: number,
  workMap: Record<string, string>,
): FormulaStep[] {
  return rows.flatMap((row, index) => {
    const n = startAt + index;
    const group = `Epoch ${n}`;
    return (["z", "p", "d", "w", "b"] as const).map((key) => ({
      key: `${prefix}-e${n}-${key}`,
      group,
      eq: logisticEq[key],
      expect: num(row[key]),
      work: pickWork(workMap, `e${n}-${key}`),
    }));
  });
}

function distanceSteps(
  prefix: string,
  iteration: number,
  rows: { obs: string; xi: string; d1: string; d2: string; cluster: string; left: string; right: string }[],
  c1: string,
  c2: string,
): FormulaStep[] {
  return rows.flatMap((row) => {
    const group = `Iteration ${iteration} · Obs ${row.obs} · x = ${row.xi}`;
    const tie = Number(row.d1) === Number(row.d2);
    return [
      { key: `${prefix}-i${iteration}-o${row.obs}-d1`, group, eq: row.left, expect: num(row.d1), work: `|${row.xi} − ${c1}| = ${row.d1}` },
      { key: `${prefix}-i${iteration}-o${row.obs}-d2`, group, eq: row.right, expect: num(row.d2), work: `|${row.xi} − ${c2}| = ${row.d2}` },
      {
        key: `${prefix}-i${iteration}-o${row.obs}-c`,
        group,
        eq: "Assign to the nearer centre. If the distances tie, use cluster 1.",
        expect: num(row.cluster),
        placeholder: "1 or 2",
        work: tie ? `Both distances are ${row.d1}, a tie, so cluster 1` : `${row.d1} vs ${row.d2}: the nearer centre is cluster ${row.cluster}`,
      },
    ];
  });
}

function centreSteps(prefix: string, iteration: number, u1: string, u2: string, w1: string, w2: string): FormulaStep[] {
  const group = `Iteration ${iteration} · new centres`;
  return [
    { key: `${prefix}-i${iteration}-u1`, group, eq: "μ1 = (sum of values in cluster 1) / (count in cluster 1)", expect: num(u1), work: w1 },
    { key: `${prefix}-i${iteration}-u2`, group, eq: "μ2 = (sum of values in cluster 2) / (count in cluster 2)", expect: num(u2), work: w2 },
  ];
}

function membershipSteps(prefix: string, iteration: number, c1: string, c2: string, u1: string, u2: string): FormulaStep[] {
  const group = `Iteration ${iteration}`;
  return [
    {
      key: `${prefix}-i${iteration}-c1`,
      group,
      eq: "Cluster 1 observation numbers. A tie goes to cluster 1.",
      expect: setOf(c1),
      placeholder: "2, 3, 4",
      work: pickWork(cityB, `i${iteration}-c1`),
    },
    {
      key: `${prefix}-i${iteration}-c2`,
      group,
      eq: "Cluster 2 observation numbers",
      expect: setOf(c2),
      placeholder: "1, 5, 6",
      work: pickWork(cityB, `i${iteration}-c2`),
    },
    { key: `${prefix}-i${iteration}-u1`, group, eq: "μ1 = (sum of values in cluster 1) / (count)", expect: num(u1), work: pickWork(cityB, `i${iteration}-u1`) },
    { key: `${prefix}-i${iteration}-u2`, group, eq: "μ2 = (sum of values in cluster 2) / (count)", expect: num(u2), work: pickWork(cityB, `i${iteration}-u2`) },
  ];
}

const cityEpochs = [
  { z: "0.2200", p: "0.5548", d: "-0.4452", w: "0.4712", b: "-0.0110" },
  { z: "0.3660", p: "0.5905", d: "-0.4095", w: "0.5368", b: "0.0709" },
  { z: "0.5003", p: "0.6225", d: "-0.3775", w: "0.5971", b: "0.1464" },
  { z: "0.6242", p: "0.6512", d: "-0.3488", w: "0.6530", b: "0.2162" },
  { z: "0.7386", p: "0.6767", d: "-0.3233", w: "0.7047", b: "0.2809" },
];

const cityDistances = [
  { obs: "1", xi: "8", d1: "7", d2: "3", cluster: "2" },
  { obs: "2", xi: "2", d1: "1", d2: "3", cluster: "1" },
  { obs: "3", xi: "3", d1: "2", d2: "2", cluster: "1" },
  { obs: "4", xi: "1", d1: "0", d2: "4", cluster: "1" },
  { obs: "5", xi: "4", d1: "3", d2: "1", cluster: "2" },
  { obs: "6", xi: "7", d1: "6", d2: "2", cluster: "2" },
  { obs: "7", xi: "6", d1: "5", d2: "1", cluster: "2" },
  { obs: "8", xi: "2", d1: "1", d2: "3", cluster: "1" },
].map((row) => ({
  ...row,
  left: `|x − μ1| = |${row.xi} − 1|`,
  right: `|x − μ2| = |${row.xi} − 5|`,
}));

export function CityCalculations() {
  const [option, setOption] = useState<Letter>("A");
  return (
    <div className="flex flex-col gap-4">
      <Callout>
        Answer either Option A or Option B. Both options carry 25 marks. Show the first iteration in full. Keep at least six decimal places in intermediate calculations and report results to four decimal places. The doctor’s paper has A and B only. Options C to L are extra practice on the same table, covering every model in the slides.
      </Callout>
      <OptionTabs value={option} onChange={setOption} />
      <Options show={option} render={(letter) => (letter === "A" ? <CityLogistic /> : letter === "B" ? <CityKMeans /> : pick(cityExtra, letter))} />
    </div>
  );
}

function CityLogistic() {
  return (
    <div className="flex flex-col gap-4">
      <Prompt>
        Use the first material record for C201. Let x = MoistureIndex / 10 and y = Rejected. Use one training record for five epochs, with one parameter update after each epoch. Start with w = 0.400000, b = −0.100000 and learning rate η = 0.200000. Do not reset w or b between epochs.
      </Prompt>
      <Prompt>
        At each epoch, calculate p = 1/[1 + e^(−(wx + b))] and δ = p − y. Then update both parameters from their old values: w(new) = w(old) − ηδx and b(new) = b(old) − ηδ.
      </Prompt>
      <Part id="cl-q4a-a" label="(a) Find x and y" marks="2">
        <Prompt>Find x and y from Table 1.</Prompt>
        <FormulaRun
          storageKey="cl-log-a"
          steps={[
            { key: "x", eq: "x = MoistureIndex / 10", expect: num("0.8"), work: "The first material row of C201 is Paper with MoistureIndex 8, so x = 8/10 = 0.8000" },
            { key: "y", eq: "y = Rejected", expect: num("1"), work: "The same row has Rejected = 1" },
          ]}
        />
      </Part>
      <Part id="cl-q4a-b" label="(b) Five epochs" marks="20">
        <Prompt>Complete five epochs. Show p, δ, the new w and the new b at each epoch.</Prompt>
        <Hint>
          <Bullet
            items={hintOf(cityAOpt, "-a-b")}
          />
        </Hint>
        <FormulaRun storageKey="cl-log-b" steps={epochSteps("cl", cityEpochs, 1, cityA)} />
      </Part>
      <Part id="cl-q4a-c" label="(c) Predict the class" marks="3">
        <Prompt>Using the final w and b, predict the class for the same record at a threshold of 0.5.</Prompt>
        <FormulaRun
          storageKey="cl-log-c"
          steps={[
            { key: "z", eq: "z = w(final)·x + b(final)", expect: num("0.8446"), work: pickWork(cityA, "z") },
            { key: "p", eq: "p = 1 / [1 + e^(−z)]", expect: num("0.6994"), work: pickWork(cityA, "p") },
            {
              key: "c",
              eq: "Class 1 if p ≥ 0.5, otherwise class 0",
              expect: text("1|class 1|rejected"),
              placeholder: "0 or 1",
              work: "p = 0.6994 is at least 0.5, so the class is 1 (Rejected), which matches y. Do not update w or b again before this prediction.",
            },
          ]}
        />
      </Part>
    </div>
  );
}

function CityKMeans() {
  return (
    <div className="flex flex-col gap-4">
      <Prompt>
        Use the MoistureIndex values from the first eight material rows of Table 1, in the order shown. Label the observations 1 to 8. Use K = 2 clusters with starting centres μ1 = 1 and μ2 = 5. In each iteration, assign every observation to the nearest centre using absolute distance, then replace each centre by the mean of its assigned values. If distances tie, assign the observation to cluster 1. Use the newly calculated centres for the next iteration. Complete five iterations even if assignments stop changing.
      </Prompt>
      <Part id="cl-q4b-a" label="(a) Eight values" marks="2">
        <Prompt>List the eight MoistureIndex values in order.</Prompt>
        <FormulaRun
          storageKey="cl-km-a"
          steps={[
            {
              key: "values",
              eq: "MoistureIndex for observations 1 to 8, in row order",
              expect: seq("8, 2, 3, 1, 4, 7, 6, 2"),
              placeholder: "8, 2, 3, …",
              work: pickWork(cityB, "values"),
            },
          ]}
        />
      </Part>
      <Part id="cl-q4b-b" label="(b) Five iterations" marks="20">
        <Prompt>For each iteration, list the observation numbers assigned to each cluster and calculate both new centres. Show the first iteration in full.</Prompt>
        <Hint>
          <Bullet
            items={hintOf(cityBOpt, "-b-b")}
          />
        </Hint>
        <FormulaRun
          storageKey="cl-km-b"
          steps={[
            ...distanceSteps("clkm", 1, cityDistances, "1", "5"),
            ...centreSteps("clkm", 1, "2", "6.25", pickWork(cityB, "i1-u1") ?? "", pickWork(cityB, "i1-u2") ?? ""),
            ...membershipSteps("clkm", 2, "2,3,4,5,8", "1,6,7", "2.4", "7"),
            ...membershipSteps("clkm", 3, "2,3,4,5,8", "1,6,7", "2.4", "7"),
            ...membershipSteps("clkm", 4, "2,3,4,5,8", "1,6,7", "2.4", "7"),
            ...membershipSteps("clkm", 5, "2,3,4,5,8", "1,6,7", "2.4", "7"),
          ]}
        />
      </Part>
      <Part id="cl-q4b-c" label="(c) Final centres" marks="3">
        <Prompt>State the final two centres and say whether the cluster assignments changed between iterations 4 and 5.</Prompt>
        <FormulaRun
          storageKey="cl-km-c"
          steps={[
            { key: "u1", eq: "Final μ1", expect: num("2.4"), work: pickWork(cityB, "u1") },
            { key: "u2", eq: "Final μ2", expect: num("7"), work: pickWork(cityB, "u2") },
            { key: "chg", eq: "Did the assignments change between iterations 4 and 5? (yes or no)", expect: text("no|n"), placeholder: "yes or no", work: pickWork(cityB, "chg") },
          ]}
        />
      </Part>
    </div>
  );
}

const medEpochs = [
  { z: "0.4133", p: "0.6019", d: "-0.3981", w: "0.5725", b: "0.1103" },
  { z: "0.5798", p: "0.6410", d: "-0.3590", w: "0.6461", b: "0.2001" },
  { z: "0.7299", p: "0.6748", d: "-0.3252", w: "0.7127", b: "0.2814" },
  { z: "0.8658", p: "0.7039", d: "-0.2961", w: "0.7734", b: "0.3554" },
];

const medIter1 = [
  { obs: "1", xi: "8.2", d1: "5.7", d2: "0.7", cluster: "2" },
  { obs: "2", xi: "2.4", d1: "0.1", d2: "5.1", cluster: "1" },
  { obs: "3", xi: "6.5", d1: "4", d2: "1", cluster: "2" },
  { obs: "4", xi: "1.8", d1: "0.7", d2: "5.7", cluster: "1" },
  { obs: "5", xi: "7.6", d1: "5.1", d2: "0.1", cluster: "2" },
  { obs: "6", xi: "3.1", d1: "0.6", d2: "4.4", cluster: "1" },
  { obs: "7", xi: "4.8", d1: "2.3", d2: "2.7", cluster: "1" },
  { obs: "8", xi: "8.8", d1: "6.3", d2: "1.3", cluster: "2" },
].map((row) => ({
  ...row,
  left: `|x − μ1| = |${row.xi} − 2.5|`,
  right: `|x − μ2| = |${row.xi} − 7.5|`,
}));

const medIter2 = [
  { obs: "1", xi: "8.2", d1: "5.175", d2: "0.425", cluster: "2" },
  { obs: "2", xi: "2.4", d1: "0.625", d2: "5.375", cluster: "1" },
  { obs: "3", xi: "6.5", d1: "3.475", d2: "1.275", cluster: "2" },
  { obs: "4", xi: "1.8", d1: "1.225", d2: "5.975", cluster: "1" },
  { obs: "5", xi: "7.6", d1: "4.575", d2: "0.175", cluster: "2" },
  { obs: "6", xi: "3.1", d1: "0.075", d2: "4.675", cluster: "1" },
  { obs: "7", xi: "4.8", d1: "1.775", d2: "2.975", cluster: "1" },
  { obs: "8", xi: "8.8", d1: "5.775", d2: "1.025", cluster: "2" },
].map((row) => ({
  ...row,
  left: `|x − μ1| = |${row.xi} − μ1|`,
  right: `|x − μ2| = |${row.xi} − μ2|`,
}));

const medU1 = "Cluster 1 = {2, 4, 6, 7}: (2.4 + 1.8 + 3.1 + 4.8) / 4 = 12.1/4 = 3.0250";
const medU2 = "Cluster 2 = {1, 3, 5, 8}: (8.2 + 6.5 + 7.6 + 8.8) / 4 = 31.1/4 = 7.7750";

export function MedCalculations() {
  const [option, setOption] = useState<Letter>("A");
  return (
    <div className="flex flex-col gap-4">
      <Callout>
        Complete your assigned option. Options C to L are the other calculation models from the slides, on this same table. Retain at least 6 decimal places in intermediate steps and round final reported numbers to 4 decimal places.
      </Callout>
      <OptionTabs value={option} onChange={setOption} />
      <Options show={option} render={medOption} />
    </div>
  );
}

function medOption(letter: Letter) {
  if (letter === "A") return <MedLogistic />;
  if (letter === "B") return <MedKMeans />;
  if (letter === "C") return <MedNet />;
  if (letter === "D") return <MedOls />;
  if (letter === "E") return <MedTree />;
  if (letter === "F") return <MedSvm />;
  return pick(medExtra, letter);
}

function MedLogistic() {
  return (
    <div className="flex flex-col gap-4">
      <h3 className="font-display text-lg font-semibold">Option A: Logistic regression gradient descent</h3>
      <Prompt>
        Using Obs 1 (S501, Vaccine), scale the input as x = ThermalRiskScore / 10 and set y = Spoiled. Initialise w = 0.4, b = −0.1, and learning rate η = 0.25.
      </Prompt>
      <Part id="med-a-a" label="(a) Inputs and epoch 1" marks="6">
        <Prompt>State x and y, and compute Epoch 1 (z, p, δ, w new, b new).</Prompt>
        <FormulaRun
          storageKey="med-log-a"
          steps={[
            { key: "x", eq: "x = ThermalRiskScore / 10", expect: num("0.82"), work: pickWork(medA, "x") },
            { key: "y", eq: "y = Spoiled", expect: num("1"), work: pickWork(medA, "y") },
            { key: "z", group: "Epoch 1", eq: "z = w·x + b", expect: num("0.2280"), work: pickWork(medA, "e1-z") },
            { key: "p", group: "Epoch 1", eq: "p = 1 / (1 + e^(−z))", expect: num("0.5568"), work: pickWork(medA, "e1-p") },
            { key: "d", group: "Epoch 1", eq: "δ = p − y", expect: num("-0.4432"), work: pickWork(medA, "e1-d") },
            { key: "w", group: "Epoch 1", eq: "w new = w − η·δ·x", expect: num("0.4909"), work: pickWork(medA, "e1-w") },
            { key: "b", group: "Epoch 1", eq: "b new = b − η·δ", expect: num("0.0108"), work: pickWork(medA, "e1-b") },
          ]}
        />
      </Part>
      <Part id="med-a-b" label="(b) Epochs 2 to 5" marks="14">
        <Prompt>Complete Epochs 2 to 5 in a table showing updated w and b.</Prompt>
        <Hint>
          <Bullet items={hintOf(medAOpt, "-a-b")} />
        </Hint>
        <FormulaRun storageKey="med-log-b" steps={epochSteps("med", medEpochs, 2, medA)} />
      </Part>
      <Part id="med-a-c" label="(c) Final class" marks="5">
        <Prompt>Compute the final predicted probability p after Epoch 5 and state the predicted class (threshold 0.5).</Prompt>
        <FormulaRun
          storageKey="med-log-c"
          steps={[
            { key: "z", eq: "z = w(final)·x + b(final)", expect: num("0.9896"), work: pickWork(medA, "z") },
            { key: "p", eq: "p = 1 / (1 + e^(−z))", expect: num("0.7290"), work: pickWork(medA, "p") },
            { key: "c", eq: "Class 1 if p ≥ 0.5, otherwise class 0", expect: text("1|class 1|spoiled"), placeholder: "0 or 1", work: pickWork(medA, "c") },
          ]}
        />
      </Part>
    </div>
  );
}

function MedKMeans() {
  return (
    <div className="flex flex-col gap-4">
      <h3 className="font-display text-lg font-semibold">Option B: 1D K-means clustering</h3>
      <Prompt>
        Perform 1D K-means clustering (K = 2) on the 8 ThermalRiskScore values: [8.2, 2.4, 6.5, 1.8, 7.6, 3.1, 4.8, 8.8] starting with μ1 = 2.5 and μ2 = 7.5 (assign ties to cluster 1).
      </Prompt>
      <Part id="med-b-a" label="(a) Iteration 1" marks="11">
        <Prompt>Complete Iteration 1 (distances, cluster assignments, and updated centres μ1, μ2).</Prompt>
        <Hint>
          <Bullet items={hintOf(medBOpt, "-b-b")} />
        </Hint>
        <FormulaRun
          storageKey="med-km-a"
          steps={[...distanceSteps("medkm", 1, medIter1, "2.5", "7.5"), ...centreSteps("medkm", 1, "3.025", "7.775", medU1, medU2)]}
        />
      </Part>
      <Part id="med-b-b" label="(b) Iteration 2" marks="10">
        <Prompt>Complete Iteration 2 using the updated centres from (a).</Prompt>
        <FormulaRun
          storageKey="med-km-b"
          steps={[
            ...distanceSteps("medkm", 2, medIter2, "3.025", "7.775"),
            ...centreSteps("medkm", 2, "3.025", "7.775", `The members do not change. ${medU1}`, `The members do not change. ${medU2}`),
          ]}
        />
      </Part>
      <Part id="med-b-c" label="(c) Iteration 3" marks="4">
        <Prompt>State whether the centres will change in Iteration 3 and justify your answer.</Prompt>
        <FormulaRun
          storageKey="med-km-c"
          steps={[
            {
              key: "chg",
              eq: "Will μ1 or μ2 change in iteration 3? (yes or no)",
              expect: text("no|n|no change"),
              placeholder: "yes or no",
              work: "No. Assignments did not change between iterations 1 and 2, so the means, and so the centres, cannot move.",
            },
          ]}
        />
        <Notes storageKey="med-km-why" placeholder="Why? One sentence." />
      </Part>
    </div>
  );
}

function MedNet() {
  return (
    <div className="flex flex-col gap-4">
      <h3 className="font-display text-lg font-semibold">Option C: Neural network backpropagation</h3>
      <Prompt>
        Using Obs 1 (x1 = BatchWeight_kg/1000 = 0.18, x2 = ThermalRiskScore/10 = 0.82, y = 1), initial weights w1 = 0.20, w2 = 0.50, bh = 0.10, w3 = 0.70, bo = −0.10, and η = 0.5: (a) run the forward pass (zh, ah, zo, ŷ, J); (b) compute δo, δh and update all weights and biases; (c) recompute ŷ new and verify J new is smaller than J.
      </Prompt>
      <Part id="med-c-a" label="(a) Forward pass">
        <Prompt>Run the forward pass (zh, ah, zo, ŷ, J).</Prompt>
        <Hint>
          <Bullet items={hintOf(medCOpt, "-c-a")} />
        </Hint>
        <FormulaRun
          storageKey="med-nn-a"
          steps={[
            { key: "zh", eq: "zh = w1·x1 + w2·x2 + bh", expect: num("0.5460"), work: pickWork(medC, "zh") },
            { key: "ah", eq: "ah = 1 / (1 + e^(−zh))", expect: num("0.6332"), work: pickWork(medC, "ah") },
            { key: "zo", eq: "zo = w3·ah + bo", expect: num("0.3432"), work: pickWork(medC, "zo") },
            { key: "yhat", eq: "ŷ = 1 / (1 + e^(−zo))", expect: num("0.5850"), work: pickWork(medC, "yhat") },
            { key: "j", eq: "J = ½ (y − ŷ)²", expect: num("0.0861"), work: pickWork(medC, "j") },
          ]}
        />
      </Part>
      <Part id="med-c-b" label="(b) Backpropagation">
        <Prompt>Compute δo, δh and update all weights and biases.</Prompt>
        <Hint>
          <Bullet items={hintOf(medCOpt, "-c-b")} />
        </Hint>
        <FormulaRun
          storageKey="med-nn-b"
          steps={[
            { key: "do", eq: "δo = (ŷ − y)·ŷ·(1 − ŷ)", expect: num("-0.1008"), work: pickWork(medC, "do") },
            { key: "dh", eq: "δh = δo·w3·ah·(1 − ah)", expect: num("-0.0164"), work: pickWork(medC, "dh") },
            { key: "w3", eq: "w3 ← w3 − η·δo·ah", expect: num("0.7319"), work: pickWork(medC, "w3") },
            { key: "bo", eq: "bo ← bo − η·δo", expect: num("-0.0496"), work: pickWork(medC, "bo") },
            { key: "w1", eq: "w1 ← w1 − η·δh·x1", expect: num("0.2015"), work: pickWork(medC, "w1") },
            { key: "w2", eq: "w2 ← w2 − η·δh·x2", expect: num("0.5067"), work: pickWork(medC, "w2") },
            { key: "bh", eq: "bh ← bh − η·δh", expect: num("0.1082"), work: pickWork(medC, "bh") },
          ]}
        />
      </Part>
      <Part id="med-c-c" label="(c) New cost">
        <Prompt>Recompute ŷ new and verify that J new is smaller than J.</Prompt>
        <FormulaRun
          storageKey="med-nn-c"
          steps={[
            { key: "yn", eq: "ŷ new = σ(w3 new·ah new + bo new)", expect: num("0.6026"), work: join(pickWork(medC, "ahn"), pickWork(medC, "yn")) },
            { key: "jn", eq: "J new = ½ (y − ŷ new)²", expect: num("0.0790"), work: pickWork(medC, "jn") },
          ]}
        />
      </Part>
    </div>
  );
}

function MedOls() {
  return (
    <div className="flex flex-col gap-4">
      <h3 className="font-display text-lg font-semibold">Option D: Simple linear regression (OLS)</h3>
      <Prompt>
        Predict y = BatchWeight_kg from x = ThermalRiskScore across all 8 rows: (a) compute x̄, ȳ and the sums Σ(xi − x̄)² and Σ(xi − x̄)(yi − ȳ); (b) find slope b and intercept a; (c) predict BatchWeight_kg at ThermalRiskScore = 5.0 and compute Obs 1's residual.
      </Prompt>
      <Part id="med-d-a" label="(a) Means and sums">
        <Prompt>Compute x̄, ȳ, Σ(xi − x̄)² and Σ(xi − x̄)(yi − ȳ).</Prompt>
        <Hint>
          <Bullet items={hintOf(medDOpt, "-d-a")} />
        </Hint>
        <FormulaRun
          storageKey="med-ols-a"
          steps={[
            { key: "xb", eq: "x̄ = Σx / n", expect: num("5.4"), work: pickWork(medD, "xb") },
            { key: "yb", eq: "ȳ = Σy / n", expect: num("317.5"), work: pickWork(medD, "yb") },
            { key: "sxx", eq: "Σ(xi − x̄)²", expect: num("53.06"), work: pickWork(medD, "sxx") },
            { key: "sxy", eq: "Σ(xi − x̄)(yi − ȳ)", expect: num("-996"), work: pickWork(medD, "sxy") },
          ]}
        />
      </Part>
      <Part id="med-d-b" label="(b) Slope and intercept">
        <Prompt>Find slope b and intercept a.</Prompt>
        <FormulaRun
          storageKey="med-ols-b"
          steps={[
            { key: "b", eq: "b = Σ(xi − x̄)(yi − ȳ) / Σ(xi − x̄)²", expect: num("-18.7712"), work: pickWork(medD, "b") },
            { key: "a", eq: "a = ȳ − b·x̄", expect: num("418.8645"), work: pickWork(medD, "a") },
          ]}
        />
      </Part>
      <Part id="med-d-c" label="(c) Prediction and residual">
        <Prompt>Predict BatchWeight_kg at ThermalRiskScore = 5.0 and compute the residual for Obs 1.</Prompt>
        <FormulaRun
          storageKey="med-ols-c"
          steps={[
            { key: "y5", eq: "ŷ = a + b·x    at x = 5", expect: num("325.0085"), work: pickWork(medD, "yp") },
            { key: "e1", eq: "e = y − ŷ    for Obs 1 (x = 8.2, y = 180)", expect: num("-84.9406"), work: pickWork(medD, "res") },
          ]}
        />
      </Part>
    </div>
  );
}

function MedTree() {
  return (
    <div className="flex flex-col gap-4">
      <h3 className="font-display text-lg font-semibold">Option E: Decision tree root split</h3>
      <Prompt>
        Compare DrugCategory with FleetType to classify Spoiled. The parent set has 4 spoiled and 4 accepted. (a) compute parent entropy H(S) and Gini G(S); (b) compute IG(S, A) and ΔG for both features; (c) select the root node and write the leaf rules for Vaccine and Insulin.
      </Prompt>
      <Part id="med-e-a" label="(a) Parent impurity">
        <Prompt>Compute parent entropy H(S) and Gini G(S).</Prompt>
        <Hint>
          <Bullet items={hintOf(medEOpt, "-e-a")} />
        </Hint>
        <FormulaRun
          storageKey="med-tree-a"
          steps={[
            { key: "h", eq: "H(S) = − Σ p·log2(p)", expect: num("1"), work: pickWork(medE, "h") },
            { key: "g", eq: "G(S) = 1 − Σ p²", expect: num("0.5"), work: pickWork(medE, "g") },
          ]}
        />
      </Part>
      <Part id="med-e-b" label="(b) Feature gains">
        <Prompt>Compute IG(S, A) and ΔG for DrugCategory, then for FleetType.</Prompt>
        <Hint>
          <Bullet items={hintOf(medEOpt, "-e-b")} />
        </Hint>
        <FormulaRun
          storageKey="med-tree-b"
          steps={[
            { key: "igd", group: "DrugCategory", eq: "IG(S, DrugCategory) = H(S) − Σ (|Sv|/|S|) H(Sv)", expect: num("0.75"), work: join(pickWork(medE, "wh-10"), `IG = ${pickWork(medE, "ig-10")}`) },
            { key: "dgd", group: "DrugCategory", eq: "ΔG(S, DrugCategory) = G(S) − Σ (|Sv|/|S|) G(Sv)", expect: num("0.375"), work: join(pickWork(medE, "wg-10"), `ΔG = ${pickWork(medE, "dg-10")}`) },
            { key: "igf", group: "FleetType", eq: "IG(S, FleetType) = H(S) − Σ (|Sv|/|S|) H(Sv)", expect: num("0"), work: join(pickWork(medE, "wh-8"), `IG = ${pickWork(medE, "ig-8")}`) },
            { key: "dgf", group: "FleetType", eq: "ΔG(S, FleetType) = G(S) − Σ (|Sv|/|S|) G(Sv)", expect: num("0"), work: join(pickWork(medE, "wg-8"), `ΔG = ${pickWork(medE, "dg-8")}`) },
          ]}
        />
      </Part>
      <Part id="med-e-c" label="(c) Root and leaf rules">
        <Prompt>Select the root node and write the leaf rules for Vaccine and Insulin.</Prompt>
        <FormulaRun
          storageKey="med-tree-c"
          steps={[{ key: "root", eq: "Root = the feature with the larger information gain", expect: text("drugcategory|drug category"), placeholder: "Feature name", work: pickWork(medE, "root") }]}
        />
        <Notes storageKey="med-tree-rules" placeholder="IF DrugCategory = Vaccine THEN …  IF Insulin THEN …" />
      </Part>
    </div>
  );
}

function MedSvm() {
  return (
    <div className="flex flex-col gap-4">
      <h3 className="font-display text-lg font-semibold">Option F: Linear SVM</h3>
      <Prompt>
        With x1 = BatchWeight_kg/1000, x2 = ThermalRiskScore/10, w = (1.2, 4.5), and b = −2.8: (a) compute ||w|| and margin width 2/||w||; (b) compute f(x) and the predicted class for Obs 3 and Obs 7; (c) check whether yi·f(xi) ≥ 1 for both rows. Class +1 is spoiled and −1 is accepted.
      </Prompt>
      <Part id="med-f-a" label="(a) Norm and margin">
        <Prompt>Compute ||w|| and the margin width 2/||w||.</Prompt>
        <FormulaRun
          storageKey="med-svm-a"
          steps={[
            { key: "n", eq: "||w|| = √(w1² + w2²)", expect: num("4.6573"), work: pickWork(medF, "n") },
            { key: "m", eq: "Margin width = 2 / ||w||", expect: num("0.4294"), work: pickWork(medF, "m") },
          ]}
        />
      </Part>
      <Part id="med-f-b" label="(b) Scores and classes">
        <Prompt>Compute f(x) and the predicted class for Obs 3 and Obs 7.</Prompt>
        <Hint>
          <Bullet items={hintOf(medFOpt, "-f-b")} />
        </Hint>
        <FormulaRun
          storageKey="med-svm-b"
          steps={[
            { key: "f3", group: "Obs 3 · x = (0.41, 0.65) · y = +1", eq: "f(x) = w1·x1 + w2·x2 + b", expect: num("0.6170"), work: pickWork(medF, "f3") },
            { key: "c3", group: "Obs 3 · x = (0.41, 0.65) · y = +1", eq: "Class +1 if f(x) > 0, otherwise −1", expect: text("+1|1|spoiled|+1 (spoiled)"), placeholder: "+1 or -1", work: pickWork(medF, "c3") },
            { key: "f7", group: "Obs 7 · x = (0.33, 0.48) · y = −1", eq: "f(x) = w1·x1 + w2·x2 + b", expect: num("-0.2440"), work: pickWork(medF, "f7") },
            { key: "c7", group: "Obs 7 · x = (0.33, 0.48) · y = −1", eq: "Class +1 if f(x) > 0, otherwise −1", expect: text("-1|accepted|-1 (accepted)"), placeholder: "+1 or -1", work: pickWork(medF, "c7") },
          ]}
        />
      </Part>
      <Part id="med-f-c" label="(c) Margin check">
        <Prompt>Check yi·f(xi) ≥ 1 for both rows.</Prompt>
        <FormulaRun
          storageKey="med-svm-c"
          steps={[
            { key: "y3", eq: "y·f(x) for Obs 3", expect: num("0.6170"), work: join(pickWork(medF, "pos3"), pickWork(medF, "yf3")) },
            { key: "y7", eq: "y·f(x) for Obs 7", expect: num("0.2440"), work: join(pickWork(medF, "pos7"), pickWork(medF, "yf7")) },
          ]}
        />
      </Part>
    </div>
  );
}
