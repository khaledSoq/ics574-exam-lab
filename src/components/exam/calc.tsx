import { useState } from "react";
import { FormulaRun, Notes, num, seq, setOf, text, type FormulaStep } from "./practice";
import { Bullet, Callout, Hint, Part, Prompt, Reveal } from "./ui";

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
): FormulaStep[] {
  return rows.flatMap((row, index) => {
    const n = startAt + index;
    const group = `Epoch ${n}`;
    return (["z", "p", "d", "w", "b"] as const).map((key) => ({
      key: `${prefix}-e${n}-${key}`,
      group,
      eq: logisticEq[key],
      expect: num(row[key]),
    }));
  });
}

function distanceSteps(
  prefix: string,
  iteration: number,
  rows: { obs: string; xi: string; d1: string; d2: string; cluster: string; left: string; right: string }[],
): FormulaStep[] {
  return rows.flatMap((row) => {
    const group = `Iteration ${iteration} · Obs ${row.obs} · x = ${row.xi}`;
    return [
      { key: `${prefix}-i${iteration}-o${row.obs}-d1`, group, eq: row.left, expect: num(row.d1) },
      { key: `${prefix}-i${iteration}-o${row.obs}-d2`, group, eq: row.right, expect: num(row.d2) },
      {
        key: `${prefix}-i${iteration}-o${row.obs}-c`,
        group,
        eq: "Assign to the nearer centre. If the distances tie, use cluster 1.",
        expect: num(row.cluster),
        placeholder: "1 or 2",
      },
    ];
  });
}

function centreSteps(prefix: string, iteration: number, u1: string, u2: string): FormulaStep[] {
  const group = `Iteration ${iteration} · new centres`;
  return [
    { key: `${prefix}-i${iteration}-u1`, group, eq: "μ1 = (sum of values in cluster 1) / (count in cluster 1)", expect: num(u1) },
    { key: `${prefix}-i${iteration}-u2`, group, eq: "μ2 = (sum of values in cluster 2) / (count in cluster 2)", expect: num(u2) },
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
    },
    {
      key: `${prefix}-i${iteration}-c2`,
      group,
      eq: "Cluster 2 observation numbers",
      expect: setOf(c2),
      placeholder: "1, 5, 6",
    },
    { key: `${prefix}-i${iteration}-u1`, group, eq: "μ1 = (sum of values in cluster 1) / (count)", expect: num(u1) },
    { key: `${prefix}-i${iteration}-u2`, group, eq: "μ2 = (sum of values in cluster 2) / (count)", expect: num(u2) },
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
  const [option, setOption] = useState<"A" | "B">("A");
  return (
    <div className="flex flex-col gap-4">
      <Callout>
        Answer either Option A or Option B. Both options carry 25 marks. Show the first iteration in full. You may use the lines below to record each result. Keep at least six decimal places in intermediate calculations and report results to four decimal places.
      </Callout>
      <div className="grid grid-cols-2 gap-2">
        {(["A", "B"] as const).map((item) => (
          <button
            key={item}
            type="button"
            className={`min-h-11 rounded-full px-3 text-sm font-semibold ${option === item ? "bg-pine text-paper" : "border border-line bg-card"}`}
            onClick={() => setOption(item)}
          >
            Option {item}
          </button>
        ))}
      </div>
      {option === "A" ? <CityLogistic /> : <CityKMeans />}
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
            { key: "x", eq: "x = MoistureIndex / 10", expect: num("0.8") },
            { key: "y", eq: "y = Rejected", expect: num("1") },
          ]}
        />
        <Reveal>
          <p>The first material row of C201 is Paper, moisture 8, Rejected 1. x = 8/10 = 0.8000. y = 1.</p>
        </Reveal>
      </Part>
      <Part id="cl-q4a-b" label="(b) Five epochs" marks="20">
        <Prompt>Complete five epochs. Show p, δ, the new w and the new b at each epoch.</Prompt>
        <Hint>
          <Bullet
            items={[
              "x, y, and η stay fixed. Feed each new w and b into the next epoch.",
              "y is 1, so δ = p − 1 is negative and both parameters move up.",
              "Write z = wx + b before the sigmoid. Keep six decimals, then report four.",
            ]}
          />
        </Hint>
        <FormulaRun storageKey="cl-log-b" steps={epochSteps("cl", cityEpochs, 1)} />
        <Reveal title="Worked solution">
          <p>Epoch 1 from w = 0.400000 and b = −0.100000: z = 0.220000, p = 0.5548, δ = −0.4452, w = 0.4712, b = −0.0110.</p>
          <p className="mt-2">Epochs 2 to 5 (p, δ, w new, b new): 0.5905, −0.4095, 0.5368, 0.0709 · 0.6225, −0.3775, 0.5971, 0.1464 · 0.6512, −0.3488, 0.6530, 0.2162 · 0.6767, −0.3233, 0.7047, 0.2809.</p>
        </Reveal>
      </Part>
      <Part id="cl-q4a-c" label="(c) Predict the class" marks="3">
        <Prompt>Using the final w and b, predict the class for the same record at a threshold of 0.5.</Prompt>
        <FormulaRun
          storageKey="cl-log-c"
          steps={[
            { key: "z", eq: "z = w(final)·x + b(final)", expect: num("0.8446") },
            { key: "p", eq: "p = 1 / [1 + e^(−z)]", expect: num("0.6994") },
            { key: "c", eq: "Class 1 if p ≥ 0.5, otherwise class 0", expect: text("1|class 1|rejected"), placeholder: "0 or 1" },
          ]}
        />
        <Reveal>
          <p>z = 0.704693×0.8 + 0.280867 = 0.8446. p = 0.6994. That is at least 0.5, so the class is 1 (Rejected), which matches y. Do not update w or b again before this prediction.</p>
        </Reveal>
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
            },
          ]}
        />
        <Reveal>
          <p>8, 2, 3, 1, 4, 7, 6, 2.</p>
        </Reveal>
      </Part>
      <Part id="cl-q4b-b" label="(b) Five iterations" marks="20">
        <Prompt>For each iteration, list the observation numbers assigned to each cluster and calculate both new centres. Show the first iteration in full.</Prompt>
        <Hint>
          <Bullet
            items={[
              "Observation 3 ties on iteration 1: both distances are 2, so it goes to cluster 1.",
              "Means use the moisture values, not the observation numbers.",
              "Once the membership list stops changing, later centres stay put. Still complete all five iterations.",
            ]}
          />
        </Hint>
        <FormulaRun
          storageKey="cl-km-b"
          steps={[
            ...distanceSteps("clkm", 1, cityDistances),
            ...centreSteps("clkm", 1, "2", "6.25"),
            ...membershipSteps("clkm", 2, "2,3,4,5,8", "1,6,7", "2.4", "7"),
            ...membershipSteps("clkm", 3, "2,3,4,5,8", "1,6,7", "2.4", "7"),
            ...membershipSteps("clkm", 4, "2,3,4,5,8", "1,6,7", "2.4", "7"),
            ...membershipSteps("clkm", 5, "2,3,4,5,8", "1,6,7", "2.4", "7"),
          ]}
        />
        <Reveal title="Worked solution">
          <p>Iteration 1: cluster 1 is observations 2, 3, 4, 8 (values 2, 3, 1, 2). μ1 = 8/4 = 2.0000. Cluster 2 is 1, 5, 6, 7 (values 8, 4, 7, 6). μ2 = 25/4 = 6.2500.</p>
          <p className="mt-2">Iteration 2 moves observation 5 into cluster 1. Cluster 1 = {"{2, 3, 4, 5, 8}"}, mean 2.4000. Cluster 2 = {"{1, 6, 7}"}, mean 7.0000.</p>
          <p className="mt-2">Iterations 3, 4, and 5 keep those members, so the centres stay 2.4000 and 7.0000.</p>
        </Reveal>
      </Part>
      <Part id="cl-q4b-c" label="(c) Final centres" marks="3">
        <Prompt>State the final two centres and say whether the cluster assignments changed between iterations 4 and 5.</Prompt>
        <FormulaRun
          storageKey="cl-km-c"
          steps={[
            { key: "u1", eq: "Final μ1", expect: num("2.4") },
            { key: "u2", eq: "Final μ2", expect: num("7") },
            { key: "chg", eq: "Did the assignments change between iterations 4 and 5? (yes or no)", expect: text("no|n"), placeholder: "yes or no" },
          ]}
        />
        <Reveal>
          <p>Final centres are μ1 = 2.4000 and μ2 = 7.0000. Assignments did not change between iterations 4 and 5. They had already settled at iteration 2.</p>
        </Reveal>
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

const options = ["A", "B", "C", "D", "E", "F", "G"] as const;

export function MedCalculations() {
  const [option, setOption] = useState<(typeof options)[number]>("A");
  return (
    <div className="flex flex-col gap-4">
      <Callout>
        Complete your assigned option. Options C to G are the other calculation models on this same table. Retain at least 6 decimal places in intermediate steps and round final reported numbers to 4 decimal places.
      </Callout>
      <div className="flex gap-2 overflow-x-auto">
        {options.map((item) => (
          <button
            key={item}
            type="button"
            className={`min-h-11 shrink-0 rounded-full px-4 text-sm font-semibold ${option === item ? "bg-pine text-paper" : "border border-line bg-card"}`}
            onClick={() => setOption(item)}
          >
            Option {item}
          </button>
        ))}
      </div>
      {option === "A" && <MedLogistic />}
      {option === "B" && <MedKMeans />}
      {option === "C" && <MedNet />}
      {option === "D" && <MedOls />}
      {option === "E" && <MedTree />}
      {option === "F" && <MedSvm />}
      {option === "G" && <MedPca />}
    </div>
  );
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
            { key: "x", eq: "x = ThermalRiskScore / 10", expect: num("0.82") },
            { key: "y", eq: "y = Spoiled", expect: num("1") },
            { key: "z", group: "Epoch 1", eq: "z = w·x + b", expect: num("0.2280") },
            { key: "p", group: "Epoch 1", eq: "p = 1 / (1 + e^(−z))", expect: num("0.5568") },
            { key: "d", group: "Epoch 1", eq: "δ = p − y", expect: num("-0.4432") },
            { key: "w", group: "Epoch 1", eq: "w new = w − η·δ·x", expect: num("0.4909") },
            { key: "b", group: "Epoch 1", eq: "b new = b − η·δ", expect: num("0.0108") },
          ]}
        />
        <Reveal>
          <p>x = 8.2/10 = 0.82 and y = 1. z = 0.4×0.82 − 0.1 = 0.2280. p = 0.5568. δ = −0.4432. w = 0.4909. b = 0.0108.</p>
        </Reveal>
      </Part>
      <Part id="med-a-b" label="(b) Epochs 2 to 5" marks="14">
        <Prompt>Complete Epochs 2 to 5 in a table showing updated w and b.</Prompt>
        <FormulaRun storageKey="med-log-b" steps={epochSteps("med", medEpochs, 2)} />
        <Reveal>
          <p>Epochs 2 to 5 end at (w, b): (0.5725, 0.1103), (0.6461, 0.2001), (0.7127, 0.2814), (0.7734, 0.3554).</p>
        </Reveal>
      </Part>
      <Part id="med-a-c" label="(c) Final class" marks="5">
        <Prompt>Compute the final predicted probability p after Epoch 5 and state the predicted class (threshold 0.5).</Prompt>
        <FormulaRun
          storageKey="med-log-c"
          steps={[
            { key: "z", eq: "z = w(final)·x + b(final)", expect: num("0.9896") },
            { key: "p", eq: "p = 1 / (1 + e^(−z))", expect: num("0.7290") },
            { key: "c", eq: "Class 1 if p ≥ 0.5, otherwise class 0", expect: text("1|class 1|spoiled"), placeholder: "0 or 1" },
          ]}
        />
        <Reveal>
          <p>z = 0.773447×0.82 + 0.355423 = 0.9896, so p = 0.7290. Predict class 1 (Spoiled).</p>
        </Reveal>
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
        <FormulaRun
          storageKey="med-km-a"
          steps={[...distanceSteps("medkm", 1, medIter1), ...centreSteps("medkm", 1, "3.025", "7.775")]}
        />
        <Reveal>
          <p>Cluster 1 is observations 2, 4, 6, 7 and μ1 = 12.1/4 = 3.0250. Cluster 2 is 1, 3, 5, 8 and μ2 = 31.1/4 = 7.7750.</p>
        </Reveal>
      </Part>
      <Part id="med-b-b" label="(b) Iteration 2" marks="10">
        <Prompt>Complete Iteration 2 using the updated centres from (a).</Prompt>
        <FormulaRun
          storageKey="med-km-b"
          steps={[...distanceSteps("medkm", 2, medIter2), ...centreSteps("medkm", 2, "3.025", "7.775")]}
        />
        <Reveal>
          <p>The same members stay in each cluster, so the means stay 3.0250 and 7.7750.</p>
        </Reveal>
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
            },
          ]}
        />
        <Notes storageKey="med-km-why" placeholder="Why? One sentence." />
        <Reveal>
          <p>No. Assignments did not change between iterations 1 and 2, so the centres cannot move.</p>
        </Reveal>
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
        <FormulaRun
          storageKey="med-nn-a"
          steps={[
            { key: "zh", eq: "zh = w1·x1 + w2·x2 + bh", expect: num("0.5460") },
            { key: "ah", eq: "ah = 1 / (1 + e^(−zh))", expect: num("0.6332") },
            { key: "zo", eq: "zo = w3·ah + bo", expect: num("0.3432") },
            { key: "yhat", eq: "ŷ = 1 / (1 + e^(−zo))", expect: num("0.5850") },
            { key: "j", eq: "J = ½ (y − ŷ)²", expect: num("0.0861") },
          ]}
        />
        <Reveal>
          <p>zh = 0.20×0.18 + 0.50×0.82 + 0.10 = 0.5460. ah = 0.6332. zo = 0.3432. ŷ = 0.5850. J = 0.0861.</p>
        </Reveal>
      </Part>
      <Part id="med-c-b" label="(b) Backpropagation">
        <Prompt>Compute δo, δh and update all weights and biases.</Prompt>
        <FormulaRun
          storageKey="med-nn-b"
          steps={[
            { key: "do", eq: "δo = (ŷ − y)·ŷ·(1 − ŷ)", expect: num("-0.1008") },
            { key: "dh", eq: "δh = δo·w3·ah·(1 − ah)", expect: num("-0.0164") },
            { key: "w3", eq: "w3 ← w3 − η·δo·ah", expect: num("0.7319") },
            { key: "bo", eq: "bo ← bo − η·δo", expect: num("-0.0496") },
            { key: "w1", eq: "w1 ← w1 − η·δh·x1", expect: num("0.2015") },
            { key: "w2", eq: "w2 ← w2 − η·δh·x2", expect: num("0.5067") },
            { key: "bh", eq: "bh ← bh − η·δh", expect: num("0.1082") },
          ]}
        />
        <Reveal>
          <p>δo = −0.1008. δh = −0.0164. Updated: w3 = 0.7319, bo = −0.0496, w1 = 0.2015, w2 = 0.5067, bh = 0.1082.</p>
        </Reveal>
      </Part>
      <Part id="med-c-c" label="(c) New cost">
        <Prompt>Recompute ŷ new and verify that J new is smaller than J.</Prompt>
        <FormulaRun
          storageKey="med-nn-c"
          steps={[
            { key: "yn", eq: "ŷ new = σ(w3 new·ah new + bo new)", expect: num("0.6026") },
            { key: "jn", eq: "J new = ½ (y − ŷ new)²", expect: num("0.0790") },
          ]}
        />
        <Reveal>
          <p>ŷ new = 0.6026 and J new = 0.0790, which is smaller than 0.0861.</p>
        </Reveal>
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
        <FormulaRun
          storageKey="med-ols-a"
          steps={[
            { key: "xb", eq: "x̄ = Σx / n", expect: num("5.4") },
            { key: "yb", eq: "ȳ = Σy / n", expect: num("317.5") },
            { key: "sxx", eq: "Σ(xi − x̄)²", expect: num("53.06") },
            { key: "sxy", eq: "Σ(xi − x̄)(yi − ȳ)", expect: num("-996") },
          ]}
        />
        <Reveal>
          <p>n = 8. x̄ = 43.2/8 = 5.40. ȳ = 2540/8 = 317.50. Σ(x − x̄)² = 53.0600. Σ(x − x̄)(y − ȳ) = −996.0000.</p>
        </Reveal>
      </Part>
      <Part id="med-d-b" label="(b) Slope and intercept">
        <Prompt>Find slope b and intercept a.</Prompt>
        <FormulaRun
          storageKey="med-ols-b"
          steps={[
            { key: "b", eq: "b = Σ(xi − x̄)(yi − ȳ) / Σ(xi − x̄)²", expect: num("-18.7712") },
            { key: "a", eq: "a = ȳ − b·x̄", expect: num("418.8645") },
          ]}
        />
        <Reveal>
          <p>b = −996 / 53.06 = −18.7712. a = 317.50 − (−18.7712)×5.40 = 418.8645. So ŷ = 418.8645 − 18.7712 x.</p>
        </Reveal>
      </Part>
      <Part id="med-d-c" label="(c) Prediction and residual">
        <Prompt>Predict BatchWeight_kg at ThermalRiskScore = 5.0 and compute the residual for Obs 1.</Prompt>
        <FormulaRun
          storageKey="med-ols-c"
          steps={[
            { key: "y5", eq: "ŷ = a + b·x    at x = 5", expect: num("325.0085") },
            { key: "e1", eq: "e = y − ŷ    for Obs 1 (x = 8.2, y = 180)", expect: num("-84.9406") },
          ]}
        />
        <Reveal>
          <p>At x = 5, ŷ = 325.0085 kg. Obs 1: ŷ = 264.9406, residual = 180 − 264.9406 = −84.9406 kg.</p>
        </Reveal>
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
        <FormulaRun
          storageKey="med-tree-a"
          steps={[
            { key: "h", eq: "H(S) = − Σ p·log2(p)", expect: num("1") },
            { key: "g", eq: "G(S) = 1 − Σ p²", expect: num("0.5") },
          ]}
        />
        <Reveal>
          <p>The parent is 4/8, so H(S) = 1.0000 and G(S) = 0.5000.</p>
        </Reveal>
      </Part>
      <Part id="med-e-b" label="(b) Feature gains">
        <Prompt>Compute IG(S, A) and ΔG for DrugCategory, then for FleetType.</Prompt>
        <FormulaRun
          storageKey="med-tree-b"
          steps={[
            { key: "igd", group: "DrugCategory", eq: "IG(S, DrugCategory) = H(S) − Σ (|Sv|/|S|) H(Sv)", expect: num("0.75") },
            { key: "dgd", group: "DrugCategory", eq: "ΔG(S, DrugCategory) = G(S) − Σ (|Sv|/|S|) G(Sv)", expect: num("0.375") },
            { key: "igf", group: "FleetType", eq: "IG(S, FleetType) = H(S) − Σ (|Sv|/|S|) H(Sv)", expect: num("0") },
            { key: "dgf", group: "FleetType", eq: "ΔG(S, FleetType) = G(S) − Σ (|Sv|/|S|) G(Sv)", expect: num("0") },
          ]}
        />
        <Reveal>
          <p>DrugCategory: weighted child entropy is 0.25, so IG = 0.7500 and ΔG = 0.3750. FleetType: both branches are 2/2, so IG = 0 and ΔG = 0.</p>
        </Reveal>
      </Part>
      <Part id="med-e-c" label="(c) Root and leaf rules">
        <Prompt>Select the root node and write the leaf rules for Vaccine and Insulin.</Prompt>
        <FormulaRun
          storageKey="med-tree-c"
          steps={[{ key: "root", eq: "Root = the feature with the larger information gain", expect: text("drugcategory|drug category"), placeholder: "Feature name" }]}
        />
        <Notes storageKey="med-tree-rules" placeholder="IF DrugCategory = Vaccine THEN …  IF Insulin THEN …" />
        <Reveal>
          <p>Root is DrugCategory. IF Vaccine THEN Spoiled = 1. IF Insulin THEN Spoiled = 0.</p>
        </Reveal>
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
            { key: "n", eq: "||w|| = √(w1² + w2²)", expect: num("4.6573") },
            { key: "m", eq: "Margin width = 2 / ||w||", expect: num("0.4294") },
          ]}
        />
        <Reveal>
          <p>||w|| = √(1.44 + 20.25) = √21.69 = 4.6573. Margin width = 2/4.6573 = 0.4294.</p>
        </Reveal>
      </Part>
      <Part id="med-f-b" label="(b) Scores and classes">
        <Prompt>Compute f(x) and the predicted class for Obs 3 and Obs 7.</Prompt>
        <FormulaRun
          storageKey="med-svm-b"
          steps={[
            { key: "f3", group: "Obs 3 · x = (0.41, 0.65) · y = +1", eq: "f(x) = w1·x1 + w2·x2 + b", expect: num("0.6170") },
            { key: "c3", group: "Obs 3 · x = (0.41, 0.65) · y = +1", eq: "Class +1 if f(x) > 0, otherwise −1", expect: text("+1|1|spoiled|+1 (spoiled)"), placeholder: "+1 or -1" },
            { key: "f7", group: "Obs 7 · x = (0.33, 0.48) · y = −1", eq: "f(x) = w1·x1 + w2·x2 + b", expect: num("-0.2440") },
            { key: "c7", group: "Obs 7 · x = (0.33, 0.48) · y = −1", eq: "Class +1 if f(x) > 0, otherwise −1", expect: text("-1|accepted|-1 (accepted)"), placeholder: "+1 or -1" },
          ]}
        />
        <Reveal>
          <p>Obs 3: 1.2×0.41 + 4.5×0.65 − 2.8 = 0.6170, class +1 (Spoiled). Obs 7: 1.2×0.33 + 4.5×0.48 − 2.8 = −0.2440, class −1 (Accepted).</p>
        </Reveal>
      </Part>
      <Part id="med-f-c" label="(c) Margin check">
        <Prompt>Check yi·f(xi) ≥ 1 for both rows.</Prompt>
        <FormulaRun
          storageKey="med-svm-c"
          steps={[
            { key: "y3", eq: "y·f(x) for Obs 3", expect: num("0.6170") },
            { key: "y7", eq: "y·f(x) for Obs 7", expect: num("0.2440") },
          ]}
        />
        <Reveal>
          <p>Both products are below 1. Both points are on the correct side and both sit inside the margin.</p>
        </Reveal>
      </Part>
    </div>
  );
}

function MedPca() {
  return (
    <div className="flex flex-col gap-4">
      <h3 className="font-display text-lg font-semibold">Option G: PCA projection</h3>
      <Prompt>
        Given x1 = BatchWeight_kg (x̄1 = 317.5), x2 = ThermalRiskScore (x̄2 = 5.40), eigenvalues λ1 = 11420.5, λ2 = 7.5, and v1 = (0.9998, −0.0200): (a) centre Obs 1 and Obs 4; (b) project Obs 1 and Obs 4 onto v1; (c) compute the proportion of variance retained by PC1.
      </Prompt>
      <Part id="med-g-a" label="(a) Centred vectors">
        <Prompt>Centre Obs 1 (180, 8.2) and Obs 4 (520, 1.8).</Prompt>
        <FormulaRun
          storageKey="med-pca-a"
          steps={[
            { key: "a1", group: "Obs 1", eq: "x̃1 = x1 − x̄1", expect: num("-137.5") },
            { key: "a2", group: "Obs 1", eq: "x̃2 = x2 − x̄2", expect: num("2.8") },
            { key: "b1", group: "Obs 4", eq: "x̃1 = x1 − x̄1", expect: num("202.5") },
            { key: "b2", group: "Obs 4", eq: "x̃2 = x2 − x̄2", expect: num("-3.6") },
          ]}
        />
        <Reveal>
          <p>Obs 1 centred is (−137.50, +2.80). Obs 4 centred is (+202.50, −3.60).</p>
        </Reveal>
      </Part>
      <Part id="med-g-b" label="(b) Projection">
        <Prompt>Project Obs 1 and Obs 4 onto v1.</Prompt>
        <FormulaRun
          storageKey="med-pca-b"
          steps={[
            { key: "z1", group: "Obs 1", eq: "z = v11·x̃1 + v12·x̃2", expect: num("-137.5285") },
            { key: "z4", group: "Obs 4", eq: "z = v11·x̃1 + v12·x̃2", expect: num("202.5315") },
          ]}
        />
        <Reveal>
          <p>z1 = 0.9998×(−137.50) + (−0.0200)×2.80 = −137.5285. z4 = 0.9998×202.50 + (−0.0200)×(−3.60) = 202.5315.</p>
        </Reveal>
      </Part>
      <Part id="med-g-c" label="(c) Variance retained">
        <Prompt>Compute the proportion of variance retained by PC1.</Prompt>
        <FormulaRun
          storageKey="med-pca-c"
          steps={[{ key: "var", eq: "λ1 / (λ1 + λ2)", expect: num("0.9993") }]}
        />
        <Reveal>
          <p>11420.5 / 11428.0 = 0.9993, which is 99.93%. Dropping PC2 is justified.</p>
        </Reveal>
      </Part>
    </div>
  );
}
