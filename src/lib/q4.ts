// Question 4 engine. Every number in a worked answer is computed here from the table,
// so the steps, the checker and the worked text can never disagree.
// The same maths was checked independently in Python (finite differences, polyfit, eigh).
import type { CellExpect } from "@/components/exam/practice";

export type Q4Step = { key: string; eq: string; expect: CellExpect; group?: string; placeholder?: string };
export type Q4Part = {
  id: string;
  label: string;
  marks: string;
  prompt: string;
  steps: Q4Step[];
  reveal: string[];
  hint?: string[];
  notes?: string;
};
export type Q4Option = { letter: string; title: string; intro: string[]; parts: Q4Part[] };
export type Labels = { 1: string; 0: string };
export type Raw = (string | number)[];

const sig = (z: number) => 1 / (1 + Math.exp(-z));
const fix = (v: number, n: number) => {
  const s = v.toFixed(n);
  return /^-0\.0+$/.test(s) ? s.slice(1) : s;
};
const f4 = (v: number) => fix(v, 4);
const f6 = (v: number) => fix(v, 6);
const m = (s: string) => s.replace(/-/g, "−");
const d = (v: number, n = 4) => m(n === 4 ? f4(v) : f6(v));
const g = (v: number) => m(v.toFixed(6).replace(/0+$/, "").replace(/\.$/, ""));
const N = (v: number): CellExpect => ({ value: f4(v), mode: "num" });
const T = (v: string): CellExpect => ({ value: v, mode: "text" });
const S = (v: string): CellExpect => ({ value: v, mode: "set" });
const Q = (v: string): CellExpect => ({ value: v, mode: "seq" });
const sum = (a: number[]) => a.reduce((s, v) => s + v, 0);
const mean = (a: number[]) => sum(a) / a.length;
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function step(key: string, eq: string, expect: CellExpect, group?: string, placeholder?: string): Q4Step {
  const s: Q4Step = { key, eq, expect };
  if (group) s.group = group;
  if (placeholder) s.placeholder = placeholder;
  return s;
}
function part(id: string, label: string, marks: number, prompt: string, steps: Q4Step[], reveal: string[], hint?: string[], notes?: string): Q4Part {
  const p: Q4Part = { id, label, marks: String(marks), prompt, steps, reveal };
  if (hint) p.hint = hint;
  if (notes) p.notes = notes;
  return p;
}

/* A. Logistic regression */
export type AParams = { record: string; recordShort: string; scoreName: string; yName: string; score: number; y: number; w: number; b: number; eta: number; labels: Labels };
export function optA(P: AParams, pre: string): Q4Option {
  const x = P.score / 10;
  const y = P.y;
  const eta = P.eta;
  let w = P.w;
  let b = P.b;
  const steps: Q4Step[] = [];
  const rows: number[][] = [];
  for (let e = 1; e <= 5; e++) {
    const z = w * x + b;
    const p = sig(z);
    const dl = p - y;
    const wn = w - eta * dl * x;
    const bn = b - eta * dl;
    rows.push([e, w, b, z, p, dl, wn, bn]);
    const items: [string, number, string][] = [
      ["z", z, "z = w·x + b"],
      ["p", p, "p = 1 / [1 + e^(−z)]"],
      ["d", dl, "δ = p − y"],
      ["w", wn, "w(new) = w(old) − η·δ·x"],
      ["b", bn, "b(new) = b(old) − η·δ"],
    ];
    for (const [k, v, eq] of items) steps.push(step(`e${e}-${k}`, eq, N(v), `Epoch ${e}`));
    w = wn;
    b = bn;
  }
  const zf = w * x + b;
  const pf = sig(zf);
  const cls = pf >= 0.5 ? 1 : 0;
  const e1 = rows[0];
  const rev1 = [
    `Epoch 1 in full: z = (${g(P.w)})(${g(x)}) + (${g(P.b)}) = ${d(e1[3], 6)}. p = 1/(1 + e^(−${f6(e1[3])})) = ${d(e1[4], 6)} ≈ ${d(e1[4])}. δ = ${d(e1[4], 6)} − ${y} = ${d(e1[5], 6)}. w = ${g(P.w)} − (${g(eta)})(${d(e1[5], 6)})(${g(x)}) = ${d(e1[6], 6)}. b = ${g(P.b)} − (${g(eta)})(${d(e1[5], 6)}) = ${d(e1[7], 6)}.`,
    ...rows.slice(1).map((r) => `Epoch ${r[0]}: z = ${d(r[3])}, p = ${d(r[4])}, δ = ${d(r[5])}, w = ${d(r[6])}, b = ${d(r[7])}.`),
  ];
  const sign = y === 1 ? "negative, so w and b move up" : "positive, so w and b move down";
  const lab = P.labels;
  return {
    letter: "A",
    title: "Logistic regression (gradient descent)",
    intro: [
      `Use ${P.record}. Let x = ${P.scoreName} / 10 and y = ${P.yName}. Use one training record for five epochs, with one parameter update after each epoch. Start with w = ${m(f6(P.w))}, b = ${m(f6(P.b))} and learning rate η = ${f6(eta)}. Do not reset w or b between epochs.`,
      "At each epoch, calculate p = 1/[1 + e^(−(wx + b))] and δ = p − y. Then update both parameters from their old values: w(new) = w(old) − ηδx and b(new) = b(old) − ηδ.",
    ],
    parts: [
      part(`${pre}-a-a`, "(a) Find x and y", 2, "Find x and y from the table.", [step("x", `x = ${P.scoreName} / 10`, N(x)), step("y", `y = ${P.yName}`, N(y))], [
        `${P.recordShort}: ${P.scoreName} = ${P.score} and ${P.yName} = ${y}. x = ${P.score}/10 = ${d(x)}. y = ${y}.`,
      ]),
      part(`${pre}-a-b`, "(b) Five epochs", 20, "Complete five epochs. Show p, δ, the new w and the new b at each epoch.", steps, rev1, [
        "x, y and η stay fixed. Feed each new w and b into the next epoch.",
        `y = ${y}, so δ = p − ${y} is ${sign}.`,
        "Write z = wx + b before the sigmoid. Check: z > 0 gives p > 0.5, z < 0 gives p < 0.5.",
        "Update w and b from the same old δ. Do not use the new w when you update b.",
      ]),
      part(
        `${pre}-a-c`,
        "(c) Predict the class",
        3,
        "Using the final w and b, predict the class for the same record at a threshold of 0.5.",
        [
          step("z", "z = w(final)·x + b(final)", N(zf)),
          step("p", "p = 1 / [1 + e^(−z)]", N(pf)),
          step("c", "Class 1 if p ≥ 0.5, otherwise class 0", T(`${cls}|class ${cls}|${lab[cls]}`), undefined, "0 or 1"),
        ],
        [
          `z = (${d(w, 6)})(${g(x)}) + (${d(b, 6)}) = ${d(zf)}. p = ${d(pf)}, which is ${cls ? "at least" : "below"} 0.5, so the class is ${cls} (${cap(lab[cls])}). ${cls === y ? "That matches" : "That does not match"} y = ${y}.`,
        ],
      ),
    ],
  };
}

/* B. K-means */
export type BParams = { scoreName: string; values: number[]; m1: number; m2: number };
export function optB(P: BParams, pre: string): Q4Option {
  const xs = P.values;
  const steps: Q4Step[] = [];
  const hist: { it: number; c1: number[]; c2: number[]; na: number; nb: number }[] = [];
  let a = P.m1;
  let b = P.m2;
  for (let it = 1; it <= 5; it++) {
    const c1 = xs.map((x, i) => (Math.abs(x - a) <= Math.abs(x - b) ? i + 1 : 0)).filter(Boolean);
    const c2 = xs.map((_, i) => i + 1).filter((i) => !c1.includes(i));
    if (it === 1) {
      xs.forEach((x, i) => {
        const grp = `Iteration 1 · Obs ${i + 1} · x = ${g(x)}`;
        steps.push(
          step(`i1-o${i + 1}-d1`, `|x − μ1| = |${g(x)} − ${g(a)}|`, N(Math.abs(x - a)), grp),
          step(`i1-o${i + 1}-d2`, `|x − μ2| = |${g(x)} − ${g(b)}|`, N(Math.abs(x - b)), grp),
          step(`i1-o${i + 1}-c`, "Assign to the nearer centre. If the distances tie, use cluster 1.", N(c1.includes(i + 1) ? 1 : 2), grp, "1 or 2"),
        );
      });
    }
    const na = sum(c1.map((i) => xs[i - 1])) / c1.length;
    const nb = sum(c2.map((i) => xs[i - 1])) / c2.length;
    hist.push({ it, c1, c2, na, nb });
    if (it === 1) {
      steps.push(
        step("i1-u1", "μ1 = (sum of values in cluster 1) / (count in cluster 1)", N(na), "Iteration 1 · new centres"),
        step("i1-u2", "μ2 = (sum of values in cluster 2) / (count in cluster 2)", N(nb), "Iteration 1 · new centres"),
      );
    } else {
      const grp = `Iteration ${it}`;
      steps.push(
        step(`i${it}-c1`, "Cluster 1 observation numbers. A tie goes to cluster 1.", S(c1.join(",")), grp, "1, 2, 4"),
        step(`i${it}-c2`, "Cluster 2 observation numbers", S(c2.join(",")), grp, "3, 5, 6"),
        step(`i${it}-u1`, "μ1 = (sum of values in cluster 1) / (count)", N(na), grp),
        step(`i${it}-u2`, "μ2 = (sum of values in cluster 2) / (count)", N(nb), grp),
      );
    }
    a = na;
    b = nb;
  }
  const ties = xs.map((x, i) => (Math.abs(x - P.m1) === Math.abs(x - P.m2) ? i + 1 : 0)).filter(Boolean);
  const h1 = hist[0];
  const rev = [
    "Iteration 1: " +
      xs
        .map((x, i) => `Obs ${i + 1} (x = ${g(x)}): ${g(Math.abs(x - P.m1))} vs ${g(Math.abs(x - P.m2))} → cluster ${h1.c1.includes(i + 1) ? 1 : 2}${ties.includes(i + 1) ? " (tie)" : ""}`)
        .join("; ") +
      ".",
    ...hist.map(
      (h) =>
        `Iteration ${h.it}: cluster 1 = {${h.c1.join(", ")}}, μ1 = (${h.c1.map((i) => g(xs[i - 1])).join("+")})/${h.c1.length} = ${d(h.na)}. Cluster 2 = {${h.c2.join(", ")}}, μ2 = (${h.c2.map((i) => g(xs[i - 1])).join("+")})/${h.c2.length} = ${d(h.nb)}.`,
    ),
  ];
  const same = (p: number[], q: number[]) => p.join() === q.join();
  const changes = [2, 3, 4, 5].filter((it) => !same(hist[it - 1].c1, hist[it - 2].c1));
  const last = hist[4];
  const chg45 = !same(hist[4].c1, hist[3].c1);
  const hint = [
    "Label observations 1 to 8 so you never confuse an observation number with its value.",
    `Watch the tie rule: ${ties.length ? `observation ${ties.join(", ")} ties on iteration 1 and goes to cluster 1.` : "check every distance pair for a tie."}`,
    "Means use the values, not the observation numbers.",
    "Once the membership stops changing, the centres stay put. Still complete all five iterations.",
  ];
  if (changes.length) hint.splice(2, 0, `Recompute every distance with the new centres. Membership changes at iteration ${changes.join(", ")}.`);
  const vals = xs.map(g).join(", ");
  return {
    letter: "B",
    title: "K-means clustering (1D)",
    intro: [
      `Use the ${P.scoreName} values from the first eight rows of the table, in the order shown. Label the observations 1 to 8. Use K = 2 clusters with starting centres μ1 = ${g(P.m1)} and μ2 = ${g(P.m2)}. In each iteration, assign every observation to the nearest centre using absolute distance, then replace each centre by the mean of its assigned values. If distances tie, assign the observation to cluster 1. Use the newly calculated centres for the next iteration. Complete five iterations even if assignments stop changing.`,
    ],
    parts: [
      part(`${pre}-b-a`, "(a) Eight values", 2, `List the eight ${P.scoreName} values in order.`, [
        step("values", `${P.scoreName} for observations 1 to 8, in row order`, Q(vals), undefined, xs.slice(0, 3).map(g).join(", ") + ", …"),
      ], [vals + "."]),
      part(`${pre}-b-b`, "(b) Five iterations", 20, "For each iteration, list the observation numbers assigned to each cluster and calculate both new centres. Show the first iteration in full.", steps, rev, hint),
      part(
        `${pre}-b-c`,
        "(c) Final centres",
        3,
        "State the final two centres and say whether the cluster assignments changed between iterations 4 and 5.",
        [
          step("u1", "Final μ1", N(last.na)),
          step("u2", "Final μ2", N(last.nb)),
          step("chg", "Did the assignments change between iterations 4 and 5? (yes or no)", T(chg45 ? "yes|y" : "no|n"), undefined, "yes or no"),
        ],
        [
          `Final centres are μ1 = ${d(last.na)} and μ2 = ${d(last.nb)}. Assignments ${chg45 ? "changed" : "did not change"} between iterations 4 and 5.` +
            (chg45 ? "" : ` They settled at iteration ${changes.length ? Math.max(...changes) : 1}.`),
        ],
      ),
    ],
  };
}

/* C. Neural network */
export type CParams = { record: string; x1Desc: string; x2Desc: string; x1: number; x2: number; y: number; w1: number; w2: number; bh: number; w3: number; bo: number; eta: number };
export function optC(P: CParams, pre: string): Q4Option {
  const { x1, x2, y, w1, w2, bh, w3, bo, eta } = P;
  const zh = w1 * x1 + w2 * x2 + bh;
  const ah = sig(zh);
  const zo = w3 * ah + bo;
  const yh = sig(zo);
  const J = 0.5 * (y - yh) ** 2;
  const dO = (yh - y) * yh * (1 - yh);
  const dH = dO * w3 * ah * (1 - ah);
  const w3n = w3 - eta * dO * ah;
  const bon = bo - eta * dO;
  const w1n = w1 - eta * dH * x1;
  const w2n = w2 - eta * dH * x2;
  const bhn = bh - eta * dH;
  const zhn = w1n * x1 + w2n * x2 + bhn;
  const ahn = sig(zhn);
  const zon = w3n * ahn + bon;
  const yn = sig(zon);
  const Jn = 0.5 * (y - yn) ** 2;
  return {
    letter: "C",
    title: "Neural network (one backpropagation step)",
    intro: [
      `A 2-1-1 network has one sigmoid hidden node and one sigmoid output. Use ${P.record}: x1 = ${P.x1Desc} = ${g(x1)}, x2 = ${P.x2Desc} = ${g(x2)}, y = ${y}.`,
      `Start with w1 = ${g(w1)}, w2 = ${g(w2)}, bh = ${g(bh)}, w3 = ${g(w3)}, bo = ${g(bo)} and η = ${g(eta)}. Cost J = ½(y − ŷ)². Use the old w3 when you calculate δh.`,
    ],
    parts: [
      part(
        `${pre}-c-a`,
        "(a) Forward pass",
        8,
        "Run the forward pass: zh, ah, zo, ŷ and J.",
        [
          step("zh", "zh = w1·x1 + w2·x2 + bh", N(zh)),
          step("ah", "ah = 1 / (1 + e^(−zh))", N(ah)),
          step("zo", "zo = w3·ah + bo", N(zo)),
          step("yhat", "ŷ = 1 / (1 + e^(−zo))", N(yh)),
          step("j", "J = ½ (y − ŷ)²", N(J)),
        ],
        [
          `zh = (${g(w1)})(${g(x1)}) + (${g(w2)})(${g(x2)}) + (${g(bh)}) = ${d(zh, 6)}. ah = ${d(ah, 6)}. zo = (${g(w3)})(${f6(ah)}) + (${g(bo)}) = ${d(zo, 6)}. ŷ = ${d(yh, 6)}. J = ½(${y} − ${f6(yh)})² = ${d(J)}.`,
        ],
        ["Hidden layer first, then output. Keep six decimals at every arrow.", "The sigmoid is the same formula at both nodes."],
      ),
      part(
        `${pre}-c-b`,
        "(b) Backpropagation and updates",
        12,
        "Compute δo and δh, then update w3, bo, w1, w2 and bh.",
        [
          step("do", "δo = (ŷ − y)·ŷ·(1 − ŷ)", N(dO)),
          step("dh", "δh = δo·w3(old)·ah·(1 − ah)", N(dH)),
          step("w3", "w3 ← w3 − η·δo·ah", N(w3n)),
          step("bo", "bo ← bo − η·δo", N(bon)),
          step("w1", "w1 ← w1 − η·δh·x1", N(w1n)),
          step("w2", "w2 ← w2 − η·δh·x2", N(w2n)),
          step("bh", "bh ← bh − η·δh", N(bhn)),
        ],
        [
          `δo = (${f6(yh)} − ${y})(${f6(yh)})(${f6(1 - yh)}) = ${d(dO, 6)}. δh = (${d(dO, 6)})(${g(w3)})(${f6(ah)})(${f6(1 - ah)}) = ${d(dH, 6)}.`,
          `w3 = ${d(w3n)}, bo = ${d(bon)}, w1 = ${d(w1n)}, w2 = ${d(w2n)}, bh = ${d(bhn)}.`,
        ],
        [
          `y = ${y}, so δo is ${y === 1 ? "negative and the weights move up" : "positive and the weights move down"}.`,
          "Calculate δh with the old w3, before you update it.",
          "Every update is old value minus η × δ × (the input to that weight). For a bias the input is 1.",
        ],
      ),
      part(
        `${pre}-c-c`,
        "(c) Check the new cost",
        5,
        "Run the forward pass again with the new weights and show that J has fallen.",
        [
          step("ahn", "ah(new) = σ(w1·x1 + w2·x2 + bh) with new weights", N(ahn)),
          step("yn", "ŷ(new) = σ(w3·ah(new) + bo) with new weights", N(yn)),
          step("jn", "J(new) = ½ (y − ŷ(new))²", N(Jn)),
        ],
        [`zh = ${d(zhn, 6)}, ah = ${d(ahn)}, zo = ${d(zon, 6)}, ŷ = ${d(yn)}. J(new) = ${d(Jn)}, which is ${Jn < J ? "smaller" : "not smaller"} than J = ${d(J)}.`],
      ),
    ],
  };
}

/* D. Least squares */
export type DParams = { x: number[]; y: number[]; xName: string; yName: string; x0: number; obs: number };
export function optD(P: DParams, pre: string): Q4Option {
  const xs = P.x;
  const ys = P.y;
  const n = xs.length;
  const xb = mean(xs);
  const yb = mean(ys);
  const sxx = sum(xs.map((x) => (x - xb) ** 2));
  const sxy = sum(xs.map((x, i) => (x - xb) * (ys[i] - yb)));
  const b = sxy / sxx;
  const a = yb - b * xb;
  const yp = a + b * P.x0;
  const k = P.obs;
  const yk = a + b * xs[k - 1];
  const res = ys[k - 1] - yk;
  const pairs = xs.map((x, i) => `(${g(x)}, ${g(ys[i])})`).join(", ");
  return {
    letter: "D",
    title: "Simple linear regression (least squares)",
    intro: [`Predict y = ${P.yName} from x = ${P.xName} using the first eight rows of the table. The (x, y) pairs are ${pairs}.`],
    parts: [
      part(
        `${pre}-d-a`,
        "(a) Means and sums",
        10,
        "Compute x̄, ȳ, Σ(xi − x̄)² and Σ(xi − x̄)(yi − ȳ).",
        [step("xb", "x̄ = Σx / n", N(xb)), step("yb", "ȳ = Σy / n", N(yb)), step("sxx", "Sxx = Σ(xi − x̄)²", N(sxx)), step("sxy", "Sxy = Σ(xi − x̄)(yi − ȳ)", N(sxy))],
        [`n = ${n}. x̄ = ${g(sum(xs))}/${n} = ${d(xb)}. ȳ = ${g(sum(ys))}/${n} = ${d(yb)}. Sxx = ${d(sxx)}. Sxy = ${d(sxy)}.`],
        ["Make a table with columns x, y, x − x̄, y − ȳ, (x − x̄)², (x − x̄)(y − ȳ). Sum the last two.", "Sxy keeps its sign. A negative Sxy means a falling line."],
      ),
      part(`${pre}-d-b`, "(b) Slope and intercept", 8, "Find the slope b and the intercept a.", [step("b", "b = Sxy / Sxx", N(b)), step("a", "a = ȳ − b·x̄", N(a))], [
        `b = ${d(sxy)} / ${d(sxx)} = ${d(b, 6)}. a = ${d(yb)} − (${d(b, 6)})(${d(xb)}) = ${d(a, 6)}. So ŷ = ${d(a)} ${b >= 0 ? "+" : "−"} ${d(Math.abs(b))}x.`,
      ]),
      part(
        `${pre}-d-c`,
        "(c) Prediction and residual",
        7,
        `Predict y at x = ${g(P.x0)}, then find the residual for observation ${k}.`,
        [step("yp", `ŷ = a + b·x at x = ${g(P.x0)}`, N(yp)), step("res", `e = y − ŷ for observation ${k} (x = ${g(xs[k - 1])}, y = ${g(ys[k - 1])})`, N(res))],
        [
          `At x = ${g(P.x0)}, ŷ = ${d(yp)}. Observation ${k}: ŷ = ${d(yk)}, residual = ${g(ys[k - 1])} − ${d(yk)} = ${d(res)}. A ${res < 0 ? "negative" : "positive"} residual means the line ${res < 0 ? "over" : "under"}-predicts that row.`,
        ],
      ),
    ],
  };
}

/* E. Decision tree */
const H = (c: number[]) => {
  const n = sum(c);
  return -sum(c.filter((k) => k).map((k) => (k / n) * Math.log2(k / n)));
};
const G = (c: number[]) => {
  const n = sum(c);
  return 1 - sum(c.map((k) => (k / n) ** 2));
};
export type EParams = { rows: Raw[]; yIdx: number; yName: string; features: [string, number][] };
export function optE(P: EParams, pre: string): Q4Option {
  const rows = P.rows;
  const yi = P.yIdx;
  const n = rows.length;
  const pos = rows.filter((r) => r[yi] === 1).length;
  const Hs = H([pos, n - pos]);
  const Gs = G([pos, n - pos]);
  const steps = [step("h", "H(S) = − Σ p·log2(p)", N(Hs)), step("g", "G(S) = 1 − Σ p²", N(Gs))];
  const res: { name: string; ig: number; dg: number; br: [string, number, number][] }[] = [];
  const revb: string[] = [];
  const st: Q4Step[] = [];
  for (const [name, idx] of P.features) {
    const vals: string[] = [];
    for (const r of rows) if (!vals.includes(String(r[idx]))) vals.push(String(r[idx]));
    const br: [string, number, number][] = vals.map((v) => [
      v,
      rows.filter((r) => String(r[idx]) === v && r[yi] === 1).length,
      rows.filter((r) => String(r[idx]) === v && r[yi] === 0).length,
    ]);
    const wh = sum(br.map(([, p, q]) => ((p + q) / n) * H([p, q])));
    const wg = sum(br.map(([, p, q]) => ((p + q) / n) * G([p, q])));
    const ig = Hs - wh;
    const dg = Gs - wg;
    res.push({ name, ig, dg, br });
    st.push(
      step(`wh-${idx}`, "Weighted child entropy Σ(|Sv|/|S|)·H(Sv)", N(wh), name),
      step(`ig-${idx}`, `IG(S, ${name}) = H(S) − weighted child entropy`, N(ig), name),
      step(`wg-${idx}`, "Weighted child Gini Σ(|Sv|/|S|)·G(Sv)", N(wg), name),
      step(`dg-${idx}`, `ΔG(S, ${name}) = G(S) − weighted child Gini`, N(dg), name),
    );
    revb.push(
      `${name}: ` + br.map(([v, p, q]) => `${v} ${p}/${q} (H = ${d(H([p, q]))}, G = ${d(G([p, q]))})`).join("; ") + `. Weighted H = ${d(wh)}, IG = ${d(ig)}. Weighted G = ${d(wg)}, ΔG = ${d(dg)}.`,
    );
  }
  let best = res[0];
  for (const r of res) if (r.ig > best.ig) best = r;
  const rules = best.br.map(([v, p, q]) => {
    if (p && !q) return `IF ${best.name} = ${v} THEN ${P.yName} = 1 (pure)`;
    if (q && !p) return `IF ${best.name} = ${v} THEN ${P.yName} = 0 (pure)`;
    if (p !== q) return `IF ${best.name} = ${v} THEN ${P.yName} = ${p > q ? 1 : 0} (majority ${Math.max(p, q)}/${p + q}, not pure)`;
    return `IF ${best.name} = ${v} THEN mixed ${p}/${q}, split this branch further`;
  });
  const fnames = P.features.map(([f]) => f).join(" and ");
  return {
    letter: "E",
    title: "Decision tree root split",
    intro: [
      `Use all ${n} rows of the table to classify ${P.yName}. Compare ${fnames} as the root split. Use entropy with log base 2 and the Gini index. The parent set has ${pos} rows with ${P.yName} = 1 and ${n - pos} with ${P.yName} = 0.`,
    ],
    parts: [
      part(`${pre}-e-a`, "(a) Parent impurity", 5, "Compute the parent entropy H(S) and Gini G(S).", steps, [
        `p1 = ${pos}/${n}, p0 = ${n - pos}/${n}. H(S) = ${d(Hs, 6)} ≈ ${d(Hs)}. G(S) = 1 − (${pos}/${n})² − (${n - pos}/${n})² = ${d(Gs)}.`,
      ], ["Count the 1s and 0s first. Write each branch as (1s / 0s).", "A pure branch has H = 0 and G = 0. A 50/50 branch has H = 1 and G = 0.5."]),
      part(`${pre}-e-b`, "(b) Information gain and Gini gain", 15, "For each feature, compute the weighted child impurity, IG and ΔG.", st, revb, [
        "Weight each branch by its share of the rows, |Sv| / |S|.",
        "IG = parent entropy minus the weighted child entropy. ΔG is the same idea with Gini.",
      ]),
      part(
        `${pre}-e-c`,
        "(c) Root and leaf rules",
        5,
        "Choose the root feature and write a rule for each branch.",
        [step("root", "Root = the feature with the larger information gain", T(`${best.name.toLowerCase()}|${best.name.toLowerCase().replace(/ /g, "")}`), undefined, "Feature name")],
        [
          `Root is ${best.name} (IG ${d(best.ig)} vs ` +
            res
              .filter((r) => r !== best)
              .map((r) => `${d(r.ig)} for ${r.name}`)
              .join(", ") +
            ").",
          ...rules,
        ],
        undefined,
        "IF … THEN …",
      ),
    ],
  };
}

/* F. Linear SVM */
export type FParams = { x1Desc: string; x2Desc: string; pos: string; neg: string; w: [number, number]; b: number; obs: { n: number; x1: number; x2: number; y: number }[] };
export function optF(P: FParams, pre: string): Q4Option {
  const [w1, w2] = P.w;
  const b = P.b;
  const nrm = Math.hypot(w1, w2);
  const mg = 2 / nrm;
  const st: Q4Step[] = [];
  const rv: string[] = [];
  const accept: Record<string, string> = {
    misclassified: "misclassified|wrong side|wrong",
    "on the margin": "on the margin|on margin|support vector",
    "outside the margin": "outside|outside the margin|outside margin",
    "inside the margin": "inside|inside the margin|inside margin",
  };
  for (const o of P.obs) {
    const f = w1 * o.x1 + w2 * o.x2 + b;
    const cls = f > 0 ? 1 : -1;
    const yf = o.y * f;
    const where = yf < 0 ? "misclassified" : Math.abs(yf - 1) < 1e-9 ? "on the margin" : yf > 1 ? "outside the margin" : "inside the margin";
    const grp = `Obs ${o.n} · x = (${g(o.x1)}, ${g(o.x2)}) · y = ${o.y === 1 ? "+1" : "−1"}`;
    st.push(
      step(`f${o.n}`, "f(x) = w1·x1 + w2·x2 + b", N(f), grp),
      step(`c${o.n}`, "Class +1 if f(x) > 0, otherwise −1", T(cls === 1 ? "+1|1" : "-1"), grp, "+1 or -1"),
      step(`yf${o.n}`, "y·f(x)", N(yf), grp),
      step(`pos${o.n}`, "Where is it? (outside, inside, on the margin, or misclassified)", T(accept[where]), grp, "outside / inside / misclassified"),
    );
    rv.push(
      `Obs ${o.n}: f = (${g(w1)})(${g(o.x1)}) + (${g(w2)})(${g(o.x2)}) + (${g(b)}) = ${d(f)}. Predicted ${cls === 1 ? "+1" : "−1"}, true ${o.y === 1 ? "+1" : "−1"}. y·f = ${d(yf)}, so it is ${where}.`,
    );
  }
  return {
    letter: "F",
    title: "Linear SVM",
    intro: [`Let x1 = ${P.x1Desc} and x2 = ${P.x2Desc}. Class +1 means ${P.pos} and −1 means ${P.neg}. The trained SVM has w = (${g(w1)}, ${g(w2)}) and b = ${g(b)}.`],
    parts: [
      part(`${pre}-f-a`, "(a) Norm and margin", 6, "Compute ||w|| and the margin width 2/||w||.", [step("n", "||w|| = √(w1² + w2²)", N(nrm)), step("m", "Margin width = 2 / ||w||", N(mg))], [
        `||w|| = √(${g(w1 * w1)} + ${g(w2 * w2)}) = √${g(w1 * w1 + w2 * w2)} = ${d(nrm)}. Margin = 2/${d(nrm)} = ${d(mg)}.`,
      ]),
      part(`${pre}-f-b`, "(b) Scores, classes and the margin check", 19, "For each observation, compute f(x), the predicted class and y·f(x). Say where it sits.", st, rv, [
        "f(x) > 0 predicts +1. The sign only tells the side of the line.",
        "y·f(x) ≥ 1: correct and outside the margin. 0 < y·f(x) < 1: correct but inside the margin. y·f(x) < 0: misclassified.",
        "A point with y·f(x) = 1 exactly is a support vector on the margin.",
      ]),
    ],
  };
}

/* G. PCA */
export type GParams = { x1Desc: string; x2Desc: string; X: [number, number][]; obs: number };
export function optG(P: GParams, pre: string): Q4Option {
  const X = P.X;
  const n = X.length;
  const mu = [mean(X.map((r) => r[0])), mean(X.map((r) => r[1]))];
  const Xc = X.map((r) => [r[0] - mu[0], r[1] - mu[1]]);
  const q11 = sum(Xc.map((r) => r[0] ** 2));
  const q22 = sum(Xc.map((r) => r[1] ** 2));
  const q12 = sum(Xc.map((r) => r[0] * r[1]));
  const s11 = q11 / (n - 1);
  const s22 = q22 / (n - 1);
  const s12 = q12 / (n - 1);
  const tr = s11 + s22;
  const det = s11 * s22 - s12 ** 2;
  const disc = Math.sqrt((tr * tr) / 4 - det);
  const l1 = tr / 2 + disc;
  const l2 = tr / 2 - disc;
  const len = Math.sqrt(s12 * s12 + (l1 - s11) ** 2);
  let v = [s12 / len, (l1 - s11) / len];
  if (v[0] < 0) v = [-v[0], -v[1]];
  const k = P.obs;
  const c = Xc[k - 1];
  const z = v[0] * c[0] + v[1] * c[1];
  const ret = l1 / (l1 + l2);
  const pairs = X.map(([p, q]) => `(${g(p)}, ${g(q)})`).join(", ");
  return {
    letter: "G",
    title: "Principal component analysis (2D)",
    intro: [`Let x1 = ${P.x1Desc} and x2 = ${P.x2Desc} for the first eight rows: ${pairs}. Use the sample covariance (divide by n − 1).`],
    parts: [
      part(
        `${pre}-g-a`,
        "(a) Means and covariance",
        9,
        "Compute the two means and the covariance matrix entries s11, s22 and s12.",
        [
          step("m1", "x̄1", N(mu[0])),
          step("m2", "x̄2", N(mu[1])),
          step("s11", "s11 = Σ(x1 − x̄1)² / (n − 1)", N(s11)),
          step("s22", "s22 = Σ(x2 − x̄2)² / (n − 1)", N(s22)),
          step("s12", "s12 = Σ(x1 − x̄1)(x2 − x̄2) / (n − 1)", N(s12)),
        ],
        [
          `x̄1 = ${d(mu[0])}, x̄2 = ${d(mu[1])}. Σ(x1 − x̄1)² = ${d(q11)}, Σ(x2 − x̄2)² = ${d(q22)}, Σ(x1 − x̄1)(x2 − x̄2) = ${d(q12)}. Divide each by ${n - 1}: s11 = ${d(s11)}, s22 = ${d(s22)}, s12 = ${d(s12)}.`,
        ],
        ["Centre first: subtract the mean from every value.", "Divide by n − 1 = 7, not by 8."],
      ),
      part(
        `${pre}-g-b`,
        "(b) Eigenvalues and first eigenvector",
        10,
        "Find λ1 ≥ λ2 from det(C − λI) = 0, then the unit eigenvector v1 for λ1 (first entry positive).",
        [
          step("l1", "λ1 = (s11 + s22)/2 + √[((s11 + s22)/2)² − (s11·s22 − s12²)]", N(l1)),
          step("l2", "λ2 = (s11 + s22)/2 − √[…]", N(l2)),
          step("v11", "v1, first entry: v ∝ (s12, λ1 − s11), then divide by its length", N(v[0])),
          step("v12", "v1, second entry", N(v[1])),
        ],
        [
          `Trace = ${d(tr)}, determinant = ${d(det)}. λ = ${d(tr / 2)} ± √(${d((tr * tr) / 4)} − ${d(det)}) = ${d(tr / 2)} ± ${d(disc)}, so λ1 = ${d(l1)} and λ2 = ${d(l2)}.`,
          `v ∝ (${d(s12)}, ${d(l1 - s11)}). Its length is ${d(Math.hypot(s12, l1 - s11))}, so v1 = (${d(v[0])}, ${d(v[1])}).`,
        ],
        ["For a 2×2 matrix: λ² − (trace)λ + det = 0.", "λ1 + λ2 must equal s11 + s22. Use that to check."],
      ),
      part(
        `${pre}-g-c`,
        "(c) Projection and variance kept",
        6,
        `Project observation ${k} onto v1 and compute the share of variance PC1 keeps.`,
        [step("z", `z = v11·(x1 − x̄1) + v12·(x2 − x̄2) for observation ${k}`, N(z)), step("ret", "λ1 / (λ1 + λ2)", N(ret))],
        [
          `Observation ${k} centred is (${d(c[0])}, ${d(c[1])}). z = (${d(v[0], 6)})(${d(c[0])}) + (${d(v[1], 6)})(${d(c[1])}) = ${d(z)}.`,
          `PC1 keeps ${d(l1)} / ${d(l1 + l2)} = ${d(ret)}, which is ${(ret * 100).toFixed(2)}% of the variance.`,
        ],
      ),
    ],
  };
}

/* H. AdaBoost (one round) */
export type HParams = { rows: Raw[]; yIdx: number; yName: string; stump: string; h: (r: Raw) => 1 | -1 };
export function optH(P: HParams, pre: string): Q4Option {
  const n = P.rows.length;
  const y = P.rows.map((r) => (r[P.yIdx] === 1 ? 1 : -1));
  const hx = P.rows.map(P.h);
  const wrong = y.map((v, i) => (v !== hx[i] ? i + 1 : 0)).filter(Boolean);
  const w0 = 1 / n;
  const eps = wrong.length * w0;
  const alpha = 0.5 * Math.log((1 - eps) / eps);
  const wc = w0 * Math.exp(-alpha);
  const ww = w0 * Math.exp(alpha);
  const Z = (n - wrong.length) * wc + wrong.length * ww;
  const nc = wc / Z;
  const nw = ww / Z;
  const share = wrong.length * nw;
  const table = P.rows.map((_, i) => `Obs ${i + 1}: y = ${y[i] === 1 ? "+1" : "−1"}, h = ${hx[i] === 1 ? "+1" : "−1"}${y[i] !== hx[i] ? " (wrong)" : ""}`).join("; ");
  return {
    letter: "H",
    title: "AdaBoost (one boosting round)",
    intro: [
      `Use the first ${n} rows of the table. Code ${P.yName} = 1 as y = +1 and ${P.yName} = 0 as y = −1. Every row starts with weight wᵢ = 1/${n}. The first weak learner is the stump ${P.stump}.`,
      "Use the slide formulas: εₘ = Σ wᵢ·I(yᵢ ≠ hₘ(xᵢ)), αₘ = ½ ln((1 − εₘ)/εₘ), and wᵢ ← wᵢ·exp(−αₘ·yᵢ·hₘ(xᵢ)), then divide every weight by their sum Z so they add to 1.",
    ],
    parts: [
      part(
        `${pre}-h-a`,
        "(a) Error and learner weight",
        10,
        "Apply the stump to each row, list the misclassified observations, then compute ε and α.",
        [
          step("wrong", "Observation numbers the stump gets wrong", S(wrong.join(",")), undefined, "3, 6"),
          step("eps", "ε = Σ wᵢ over the wrong rows", N(eps)),
          step("alpha", "α = ½ ln((1 − ε)/ε)", N(alpha)),
        ],
        [table + ".", `${wrong.length} of ${n} rows are wrong, each with weight 1/${n}, so ε = ${wrong.length}/${n} = ${d(eps)}. α = ½ ln(${d(1 - eps)}/${d(eps)}) = ½ ln(${d((1 - eps) / eps, 6)}) = ${d(alpha, 6)}.`],
        [
          "Write y and h(x) side by side for every row. A row is wrong when they differ.",
          "With equal starting weights, ε is just (number wrong) / n.",
          "Use the natural log. A smaller ε gives a larger α, so a better learner gets a louder vote.",
        ],
      ),
      part(
        `${pre}-h-b`,
        "(b) Update the weights",
        10,
        "Update every weight with wᵢ·exp(−α·yᵢ·hᵢ), then normalise.",
        [
          step("wc", "Correct row: wᵢ·exp(−α) (y·h = +1)", N(wc)),
          step("ww", "Wrong row: wᵢ·exp(+α) (y·h = −1)", N(ww)),
          step("z", "Z = sum of all updated weights", N(Z)),
          step("nc", "Normalised weight of a correct row = wᵢ·exp(−α) / Z", N(nc)),
          step("nw", "Normalised weight of a wrong row = wᵢ·exp(α) / Z", N(nw)),
        ],
        [
          `Correct rows: (1/${n})·e^(−${f6(alpha)}) = ${d(wc, 6)}. Wrong rows: (1/${n})·e^(${f6(alpha)}) = ${d(ww, 6)}.`,
          `Z = ${n - wrong.length} × ${f6(wc)} + ${wrong.length} × ${f6(ww)} = ${d(Z, 6)}. After dividing by Z: correct rows ${d(nc)}, wrong rows ${d(nw)}.`,
        ],
        ["For a correct row y·h = +1, so the exponent is −α and the weight shrinks.", "For a wrong row y·h = −1, so the exponent is +α and the weight grows.", "Normalise last. Check that all eight weights add to 1."],
      ),
      part(
        `${pre}-h-c`,
        "(c) What the next learner sees",
        5,
        "Find the total weight now carried by the misclassified rows, and say which rows the next learner will focus on.",
        [
          step("share", "Total normalised weight on the wrong rows", N(share)),
          step("focus", "Observation numbers the next learner focuses on", S(wrong.join(",")), undefined, "3, 6"),
        ],
        [
          `The wrong rows now carry ${wrong.length} × ${d(nw)} = ${d(share)} of the total weight, up from ${d(eps)}. AdaBoost always lifts them to exactly half, so the next stump must fix observations ${wrong.join(", ")} to beat chance.`,
        ],
      ),
    ],
  };
}

/* I. Gradient boosting (one round, squared loss) */
export type IParams = { x: number[]; y: number[]; xName: string; yName: string; t: number; nu: number };
export function optI(P: IParams, pre: string): Q4Option {
  const { x, y, t, nu } = P;
  const n = y.length;
  const F0 = mean(y);
  const r = y.map((v) => v - F0);
  const hiIdx = x.map((v, i) => (v >= t ? i : -1)).filter((i) => i >= 0);
  const loIdx = x.map((v, i) => (v < t ? i : -1)).filter((i) => i >= 0);
  const gHi = mean(hiIdx.map((i) => r[i]));
  const gLo = mean(loIdx.map((i) => r[i]));
  const hv = x.map((v) => (v >= t ? gHi : gLo));
  const F1 = hv.map((h) => F0 + nu * h);
  const sse0 = sum(r.map((v) => v * v));
  const sse1 = sum(y.map((v, i) => (v - F1[i]) ** 2));
  const pairs = x.map((v, i) => `(${g(v)}, ${g(y[i])})`).join(", ");
  return {
    letter: "I",
    title: "Gradient boosting (one round)",
    intro: [
      `Predict y = ${P.yName} from x = ${P.xName} for the first ${n} rows: ${pairs}. Use squared loss, so the negative gradient is the residual rᵢ = yᵢ − F₀(xᵢ).`,
      `Start from F₀(x) = ȳ. The weak learner h₁ is a stump that splits at ${P.xName} ≥ ${g(t)}; each leaf predicts the mean residual of its rows. Update with F₁(x) = F₀(x) + ν·h₁(x), learning rate ν = ${g(nu)}.`,
    ],
    parts: [
      part(
        `${pre}-i-a`,
        "(a) Start model and residuals",
        8,
        "Compute F₀ and the residual of every row.",
        [step("f0", "F₀ = ȳ", N(F0)), ...r.map((v, i) => step(`r${i + 1}`, `r${i + 1} = y${i + 1} − F₀ (y = ${g(y[i])})`, N(v), "Residuals"))],
        [`F₀ = ${g(sum(y))}/${n} = ${d(F0)}. Residuals: ${r.map((v, i) => `r${i + 1} = ${d(v)}`).join(", ")}.`],
        ["F₀ is one number for every row: the mean of y.", "The residuals must add to 0. Use that to check."],
      ),
      part(
        `${pre}-i-b`,
        "(b) Fit the stump to the residuals",
        6,
        `Split the rows at ${P.xName} ≥ ${g(t)} and compute each leaf value as the mean residual in that leaf.`,
        [
          step("hi", `Leaf value for ${P.xName} ≥ ${g(t)}`, N(gHi)),
          step("lo", `Leaf value for ${P.xName} < ${g(t)}`, N(gLo)),
        ],
        [
          `Rows with ${P.xName} ≥ ${g(t)}: ${hiIdx.map((i) => i + 1).join(", ")}. Mean residual = ${d(gHi)}.`,
          `Rows with ${P.xName} < ${g(t)}: ${loIdx.map((i) => i + 1).join(", ")}. Mean residual = ${d(gLo)}.`,
        ],
        ["The stump fits the residuals, not y. That is what makes it boosting."],
      ),
      part(
        `${pre}-i-c`,
        "(c) Update and check the error",
        11,
        "Compute F₁ for every row, then the sum of squared errors before and after the round.",
        [
          ...F1.map((v, i) => step(`f1-${i + 1}`, `F₁(x${i + 1}) = F₀ + ν·h₁(x${i + 1})`, N(v), "Updated predictions")),
          step("sse0", "SSE before = Σ(yᵢ − F₀)²", N(sse0), "Error"),
          step("sse1", "SSE after = Σ(yᵢ − F₁(xᵢ))²", N(sse1), "Error"),
        ],
        [
          `F₁ = ${F1.map((v, i) => `${d(v)} (row ${i + 1})`).join(", ")}.`,
          `SSE falls from ${d(sse0)} to ${d(sse1)}. ν = ${g(nu)} takes only part of the step, which is how the learning rate guards against overfitting.`,
        ],
        ["Add ν × the leaf value, not the whole leaf value.", "SSE after must be smaller than SSE before. If it is not, check the signs of the residuals."],
      ),
    ],
  };
}

/* J. Ridge regression (one predictor) */
export type JParams = { x: number[]; y: number[]; xName: string; yName: string; lambda: number; x0: number };
export function optJ(P: JParams, pre: string): Q4Option {
  const xs = P.x;
  const ys = P.y;
  const n = xs.length;
  const lam = P.lambda;
  const xb = mean(xs);
  const yb = mean(ys);
  const sxx = sum(xs.map((v) => (v - xb) ** 2));
  const sxy = sum(xs.map((v, i) => (v - xb) * (ys[i] - yb)));
  const bO = sxy / sxx;
  const bR = sxy / (sxx + lam);
  const shrink = 1 - bR / bO;
  const aR = yb - bR * xb;
  const yp = aR + bR * P.x0;
  const pairs = xs.map((v, i) => `(${g(v)}, ${g(ys[i])})`).join(", ");
  return {
    letter: "J",
    title: "Ridge regression",
    intro: [
      `Fit y = a + b·x with y = ${P.yName} and x = ${P.xName} for the first ${n} rows: ${pairs}. Use ridge regression with λ = ${g(lam)}: minimise Σ(yᵢ − a − b·xᵢ)² + λ·b². The intercept a is not penalised.`,
      "For one predictor this gives b(ridge) = Sxy / (Sxx + λ) and a = ȳ − b·x̄. With λ = 0 it is ordinary least squares.",
    ],
    parts: [
      part(
        `${pre}-j-a`,
        "(a) Means and sums",
        8,
        "Compute x̄, ȳ, Sxx and Sxy.",
        [step("xb", "x̄ = Σx / n", N(xb)), step("yb", "ȳ = Σy / n", N(yb)), step("sxx", "Sxx = Σ(xi − x̄)²", N(sxx)), step("sxy", "Sxy = Σ(xi − x̄)(yi − ȳ)", N(sxy))],
        [`x̄ = ${g(sum(xs))}/${n} = ${d(xb)}. ȳ = ${g(sum(ys))}/${n} = ${d(yb)}. Sxx = ${d(sxx)}. Sxy = ${d(sxy)}.`],
        ["These are the same sums as least squares. Ridge only changes the slope formula."],
      ),
      part(
        `${pre}-j-b`,
        "(b) Ordinary and ridge slopes",
        10,
        `Compute the least squares slope, the ridge slope with λ = ${g(lam)}, and how much ridge shrank it.`,
        [
          step("bo", "b(OLS) = Sxy / Sxx", N(bO)),
          step("br", "b(ridge) = Sxy / (Sxx + λ)", N(bR)),
          step("sh", "Shrinkage = 1 − b(ridge) / b(OLS)", N(shrink)),
        ],
        [
          `b(OLS) = ${d(sxy)} / ${d(sxx)} = ${d(bO, 6)}. b(ridge) = ${d(sxy)} / (${d(sxx)} + ${g(lam)}) = ${d(bR, 6)}.`,
          `Ridge pulls the slope ${(shrink * 100).toFixed(2)}% toward 0. A larger λ shrinks it more; λ = 0 gives back least squares.`,
        ],
        ["λ is added to Sxx only, in the denominator.", "The sign of the slope never flips. Ridge only makes it smaller in size."],
      ),
      part(
        `${pre}-j-c`,
        "(c) Intercept and prediction",
        7,
        `Compute the ridge intercept and predict y at x = ${g(P.x0)}.`,
        [step("ar", "a(ridge) = ȳ − b(ridge)·x̄", N(aR)), step("yp", `ŷ = a + b·x at x = ${g(P.x0)}`, N(yp))],
        [`a = ${d(yb)} − (${d(bR, 6)})(${d(xb)}) = ${d(aR, 6)}. At x = ${g(P.x0)}, ŷ = ${d(aR)} ${bR >= 0 ? "+" : "−"} ${d(Math.abs(bR))} × ${g(P.x0)} = ${d(yp)}.`],
      ),
    ],
  };
}

/* K. K-means in two dimensions (as in the slides) */
export type KParams = { x1Desc: string; x2Desc: string; pts: [number, number][]; c1Obs: number; c2Obs: number };
export function optK(P: KParams, pre: string): Q4Option {
  const pts = P.pts;
  const dist = (p: number[], c: number[]) => Math.hypot(p[0] - c[0], p[1] - c[1]);
  const cen = (ids: number[]) => [mean(ids.map((i) => pts[i - 1][0])), mean(ids.map((i) => pts[i - 1][1]))];
  let c1 = [...pts[P.c1Obs - 1]];
  let c2 = [...pts[P.c2Obs - 1]];
  const hist: { c1: number[]; c2: number[]; m1: number[]; m2: number[]; d: [number, number][] }[] = [];
  for (let it = 1; it <= 3; it++) {
    const dd = pts.map((p) => [dist(p, c1), dist(p, c2)] as [number, number]);
    const a = dd.map((v, i) => (v[0] <= v[1] ? i + 1 : 0)).filter(Boolean);
    const b = pts.map((_, i) => i + 1).filter((i) => !a.includes(i));
    const m1 = cen(a);
    const m2 = cen(b);
    hist.push({ c1: a, c2: b, m1, m2, d: dd });
    c1 = m1;
    c2 = m2;
  }
  const c10 = pts[P.c1Obs - 1];
  const c20 = pts[P.c2Obs - 1];
  const h1 = hist[0];
  const st1: Q4Step[] = [];
  pts.forEach((p, i) => {
    const grp = `Iteration 1 · Obs ${i + 1} · (${g(p[0])}, ${g(p[1])})`;
    st1.push(
      step(`i1-o${i + 1}-d1`, `d to C1 = √[(${g(p[0])} − ${g(c10[0])})² + (${g(p[1])} − ${g(c10[1])})²]`, N(h1.d[i][0]), grp),
      step(`i1-o${i + 1}-d2`, `d to C2 = √[(${g(p[0])} − ${g(c20[0])})² + (${g(p[1])} − ${g(c20[1])})²]`, N(h1.d[i][1]), grp),
      step(`i1-o${i + 1}-c`, "Nearer centroid (a tie goes to C1)", N(h1.c1.includes(i + 1) ? 1 : 2), grp, "1 or 2"),
    );
  });
  const cenSteps = (k: number, h: (typeof hist)[number], grp: string) => [
    step(`i${k}-m1x`, "New C1, x1 = mean x1 of cluster 1", N(h.m1[0]), grp),
    step(`i${k}-m1y`, "New C1, x2 = mean x2 of cluster 1", N(h.m1[1]), grp),
    step(`i${k}-m2x`, "New C2, x1 = mean x1 of cluster 2", N(h.m2[0]), grp),
    step(`i${k}-m2y`, "New C2, x2 = mean x2 of cluster 2", N(h.m2[1]), grp),
  ];
  const h2 = hist[1];
  const h3 = hist[2];
  const same = (p: number[], q: number[]) => p.join() === q.join();
  const moved = h1.c1.filter((i) => !h2.c1.includes(i)).concat(h2.c1.filter((i) => !h1.c1.includes(i)));
  const cl = (h: (typeof hist)[number]) => `C1 = {${h.c1.join(", ")}}, centroid (${d(h.m1[0])}, ${d(h.m1[1])}); C2 = {${h.c2.join(", ")}}, centroid (${d(h.m2[0])}, ${d(h.m2[1])})`;
  return {
    letter: "K",
    title: "K-means in two dimensions",
    intro: [
      `Let x1 = ${P.x1Desc} and x2 = ${P.x2Desc} for the first eight rows: ${pts.map((p, i) => `Obs ${i + 1} (${g(p[0])}, ${g(p[1])})`).join(", ")}.`,
      `Use K = 2 with starting centroids C1 = Obs ${P.c1Obs} (${g(c10[0])}, ${g(c10[1])}) and C2 = Obs ${P.c2Obs} (${g(c20[0])}, ${g(c20[1])}), as in the slide example. Use straight-line (Euclidean) distance, put a tie in C1, and replace each centroid by the mean of its points. Run three iterations.`,
    ],
    parts: [
      part(`${pre}-k-a`, "(a) Iteration 1 in full", 13, "Compute both distances for every observation, assign it, then compute the new centroids.", [...st1, ...cenSteps(1, h1, "Iteration 1 · new centroids")], [
        pts.map((_, i) => `Obs ${i + 1}: ${d(h1.d[i][0])} vs ${d(h1.d[i][1])} → C${h1.c1.includes(i + 1) ? 1 : 2}`).join("; ") + ".",
        `Iteration 1: ${cl(h1)}.`,
      ], [
        "Square both differences, add, then take the square root.",
        "Average x1 and x2 separately to get each new centroid.",
        "The starting centroids are data points, so each of those two rows has distance 0 to its own centroid.",
      ]),
      part(
        `${pre}-k-b`,
        "(b) Iteration 2",
        7,
        "Reassign every point to the nearer new centroid and recompute both centroids.",
        [
          step("i2-c1", "C1 observation numbers", S(h2.c1.join(",")), "Iteration 2", "2, 3, 4"),
          step("i2-c2", "C2 observation numbers", S(h2.c2.join(",")), "Iteration 2", "1, 5, 6"),
          ...cenSteps(2, h2, "Iteration 2"),
        ],
        [`Iteration 2: ${cl(h2)}.${moved.length ? ` Observation ${moved.join(", ")} changed cluster.` : ""}`],
        ["Use the centroids from iteration 1, not the starting points."],
      ),
      part(
        `${pre}-k-c`,
        "(c) Iteration 3 and convergence",
        5,
        "Run iteration 3 and say whether the clusters changed between iterations 2 and 3.",
        [
          step("i3-c1", "C1 observation numbers in iteration 3", S(h3.c1.join(",")), undefined, "2, 3, 4"),
          step("chg", "Did the clusters change between iterations 2 and 3? (yes or no)", T(same(h2.c1, h3.c1) ? "no|n" : "yes|y"), undefined, "yes or no"),
        ],
        [`Iteration 3: ${cl(h3)}. ${same(h2.c1, h3.c1) ? "Nothing changed, so the algorithm has converged and the centroids stay put." : "The clusters still changed."}`],
      ),
    ],
  };
}

/* L. Activation functions on one neuron */
export type LParams = { x1Desc: string; x2Desc: string; a: { label: string; x1: number; x2: number }; b: { label: string; x1: number; x2: number }; w1: number; w2: number; bias: number; leak: number };
export function optL(P: LParams, pre: string): Q4Option {
  const z = (r: { x1: number; x2: number }) => P.w1 * r.x1 + P.w2 * r.x2 + P.bias;
  const zA = z(P.a);
  const zB = z(P.b);
  const act = (v: number) => ({ s: sig(v), t: Math.tanh(v), r: Math.max(0, v), l: v > 0 ? v : P.leak * v });
  const A = act(zA);
  const B = act(zB);
  const dsA = A.s * (1 - A.s);
  const dtA = 1 - A.t * A.t;
  const larger = dtA > dsA ? "tanh" : "sigmoid";
  const actSteps = (tag: string, v: ReturnType<typeof act>, grp: string) => [
    step(`${tag}-s`, "Sigmoid σ(z) = 1 / (1 + e^(−z))", N(v.s), grp),
    step(`${tag}-t`, "tanh(z) = (e^z − e^(−z)) / (e^z + e^(−z))", N(v.t), grp),
    step(`${tag}-r`, "ReLU(z) = max(0, z)", N(v.r), grp),
    step(`${tag}-l`, `Leaky ReLU(z) = z if z > 0, otherwise ${g(P.leak)}·z`, N(v.l), grp),
  ];
  const show = (lab: string, zz: number, v: ReturnType<typeof act>) =>
    `${lab}: z = ${d(zz)}. σ = ${d(v.s)}, tanh = ${d(v.t)}, ReLU = ${d(v.r)}, Leaky ReLU = ${d(v.l)}.`;
  return {
    letter: "L",
    title: "Activation functions on one neuron",
    intro: [
      `One neuron takes x1 = ${P.x1Desc} and x2 = ${P.x2Desc} with weights w1 = ${g(P.w1)}, w2 = ${g(P.w2)} and bias b = ${g(P.bias)}, so z = w1·x1 + w2·x2 + b.`,
      `Record A is ${P.a.label}: x = (${g(P.a.x1)}, ${g(P.a.x2)}). Record B is ${P.b.label}: x = (${g(P.b.x1)}, ${g(P.b.x2)}). Leaky ReLU uses α = ${g(P.leak)}.`,
    ],
    parts: [
      part(`${pre}-l-a`, "(a) Weighted sums", 4, "Compute z for both records.", [step("za", "z for record A", N(zA)), step("zb", "z for record B", N(zB))], [
        `A: (${g(P.w1)})(${g(P.a.x1)}) + (${g(P.w2)})(${g(P.a.x2)}) + (${g(P.bias)}) = ${d(zA, 6)}. B: (${g(P.w1)})(${g(P.b.x1)}) + (${g(P.w2)})(${g(P.b.x2)}) + (${g(P.bias)}) = ${d(zB, 6)}.`,
      ]),
      part(`${pre}-l-b`, "(b) Four activations", 12, "Apply sigmoid, tanh, ReLU and Leaky ReLU to both z values.", [...actSteps("a", A, "Record A"), ...actSteps("b", B, "Record B")], [show("A", zA, A), show("B", zB, B)], [
        "Sigmoid lies between 0 and 1. tanh lies between −1 and 1 and has the same sign as z.",
        "For a negative z, ReLU is 0 and Leaky ReLU is α·z, a small negative number.",
      ]),
      part(
        `${pre}-l-c`,
        "(c) Gradients",
        9,
        "Compute the sigmoid and tanh gradients at record A, then the ReLU and Leaky ReLU gradients at record B. Say which activation stops learning on record B.",
        [
          step("dsa", "σ′(z) = σ(z)·(1 − σ(z)) at A", N(dsA)),
          step("dta", "tanh′(z) = 1 − tanh²(z) at A", N(dtA)),
          step("big", "Which gradient is larger at A? (sigmoid or tanh)", T(larger), undefined, "sigmoid or tanh"),
          step("drb", "ReLU′(z) at B", N(0)),
          step("dlb", "Leaky ReLU′(z) at B", N(P.leak)),
          step("dead", "Which activation gives no gradient at B?", T("relu"), undefined, "Activation name"),
        ],
        [
          `At A: σ′ = ${d(A.s, 6)} × ${d(1 - A.s, 6)} = ${d(dsA)}; tanh′ = 1 − ${d(A.t, 6)}² = ${d(dtA)}. ${larger === "tanh" ? "tanh" : "Sigmoid"} has the larger gradient, which is why the slides say tanh is steeper near 0 and learns faster.`,
          `At B, z < 0, so ReLU′ = 0 and the weights get no update from this record: this is the dying ReLU problem. Leaky ReLU′ = ${g(P.leak)}, so learning continues.`,
        ],
        ["Sigmoid's gradient is never above 0.25. tanh's peaks at 1 when z = 0.", "ReLU's gradient is 1 for z > 0 and 0 for z < 0."],
      ),
    ],
  };
}
