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

/* H. Naive Bayes */
export type HParams = { rows: Raw[]; yIdx: number; yName: string; labels: Labels; laplace?: boolean; query: [string, number, string][] };
export function optH(P: HParams, pre: string): Q4Option {
  const rows = P.rows;
  const yi = P.yIdx;
  const n = rows.length;
  const lap = Boolean(P.laplace);
  const n1 = rows.filter((r) => r[yi] === 1).length;
  const n0 = n - n1;
  const p1 = n1 / n;
  const p0 = n0 / n;
  let s1 = p1;
  let s0 = p0;
  const rv = [`Priors: P(1) = ${n1}/${n} = ${d(p1)}, P(0) = ${n0}/${n} = ${d(p0)}.`];
  const lk: Q4Step[] = [];
  for (const [name, idx, val] of P.query) {
    const K = new Set(rows.map((r) => r[idx])).size;
    const c1 = rows.filter((r) => r[idx] === val && r[yi] === 1).length;
    const c0 = rows.filter((r) => r[idx] === val && r[yi] === 0).length;
    const l1 = lap ? (c1 + 1) / (n1 + K) : c1 / n1;
    const l0 = lap ? (c0 + 1) / (n0 + K) : c0 / n0;
    s1 *= l1;
    s0 *= l0;
    const t1 = lap ? `(${c1} + 1)/(${n1} + ${K})` : `${c1}/${n1}`;
    const t0 = lap ? `(${c0} + 1)/(${n0} + ${K})` : `${c0}/${n0}`;
    lk.push(step(`l1-${idx}`, `P(${name} = ${val} | 1)`, N(l1), "Likelihoods"), step(`l0-${idx}`, `P(${name} = ${val} | 0)`, N(l0), "Likelihoods"));
    rv.push(`P(${name} = ${val} | 1) = ${t1} = ${d(l1)}. P(${name} = ${val} | 0) = ${t0} = ${d(l0)}.`);
  }
  const post = s1 / (s1 + s0);
  const cls = s1 > s0 ? 1 : 0;
  const q = P.query.map(([a, , c]) => `${a} = ${c}`).join(", ");
  const intro =
    `Use all ${n} rows to train a Naive Bayes classifier for ${P.yName}. Classify a new record with ${q}. ` +
    (lap
      ? "Apply Laplace (add-one) smoothing to every likelihood: P(v | c) = (count + 1) / (n_c + K), where K is the number of values the feature can take."
      : "Use plain counts (no smoothing).");
  return {
    letter: "H",
    title: "Naive Bayes classifier",
    intro: [intro],
    parts: [
      part(`${pre}-h-a`, "(a) Priors", 4, "Compute the two class priors.", [step("p1", `P(${P.yName} = 1) = n1 / n`, N(p1)), step("p0", `P(${P.yName} = 0) = n0 / n`, N(p0))], [rv[0]]),
      part(`${pre}-h-b`, "(b) Likelihoods", 8, "Compute each feature likelihood for both classes.", lk, rv.slice(1), [
        "Count inside each class only: the denominator is the number of rows in that class.",
        lap ? "With Laplace smoothing add 1 to the count and K to the denominator. It stops a zero count wiping out a class." : "If any count is 0, that class score becomes 0. Say so: smoothing would fix it.",
      ]),
      part(
        `${pre}-h-c`,
        "(c) Scores, posterior and class",
        13,
        "Multiply the prior by the likelihoods for each class, normalise, and choose the class.",
        [
          step("s1", "Score(1) = P(1) × Π P(feature | 1)", { value: f6(s1), mode: "num" }),
          step("s0", "Score(0) = P(0) × Π P(feature | 0)", { value: f6(s0), mode: "num" }),
          step("post", "P(1 | record) = Score(1) / [Score(1) + Score(0)]", N(post)),
          step("cls", "Predicted class", T(`${cls}|class ${cls}|${P.labels[cls]}`), undefined, "0 or 1"),
        ],
        [`Score(1) = ${f6(s1)}. Score(0) = ${f6(s0)}. P(1 | record) = ${f6(s1)} / ${f6(s1 + s0)} = ${d(post)}. Predict ${cls} (${P.labels[cls]}).`],
        ["Scores are small. Keep six decimals, then normalise so the two posteriors add to 1."],
      ),
    ],
  };
}

/* I. k-nearest neighbours */
export type IParams = { x1Desc: string; x2Desc: string; pts: [number, number, number][]; q: [number, number]; yName: string; labels: Labels };
export function optI(P: IParams, pre: string): Q4Option {
  const { pts, q } = P;
  const ds = pts.map((p, i) => ({ dist: Math.hypot(p[0] - q[0], p[1] - q[1]), i: i + 1, y: p[2] }));
  const near = [...ds].sort((a, b) => Math.round(a.dist * 1e12) - Math.round(b.dist * 1e12) || a.i - b.i).slice(0, 3);
  const votes = sum(near.map((t) => t.y));
  const cls = votes >= 2 ? 1 : 0;
  const st = ds.map((t) =>
    step(`d${t.i}`, `d(q, Obs ${t.i}) = √[(${g(pts[t.i - 1][0])} − ${g(q[0])})² + (${g(pts[t.i - 1][1])} − ${g(q[1])})²]`, N(t.dist), "Distances"),
  );
  return {
    letter: "I",
    title: "k-nearest neighbours (k = 3)",
    intro: [
      `Let x1 = ${P.x1Desc} and x2 = ${P.x2Desc}. Use the first eight rows as the training set. A new record has q = (${g(q[0])}, ${g(q[1])}). Classify it with k = 3 using Euclidean distance and a majority vote. If two distances tie, take the lower observation number first.`,
    ],
    parts: [
      part(`${pre}-i-a`, "(a) Distances", 12, "Compute the distance from q to each of the eight training rows.", st, [ds.map((t) => `Obs ${t.i}: ${d(t.dist)}`).join("; ") + "."], [
        "Scale first, then subtract. Square, add, then take the square root.",
        "Write the label of each row next to its distance.",
      ]),
      part(
        `${pre}-i-b`,
        "(b) The three nearest",
        8,
        "List the three nearest observations and count their votes.",
        [
          step("nn", "Observation numbers of the 3 nearest", S(near.map((t) => t.i).join(",")), undefined, "1, 4, 7"),
          step("votes", `How many of the 3 have ${P.yName} = 1?`, { value: String(votes), mode: "num" }, undefined, "0 to 3"),
        ],
        ["Nearest three: " + near.map((t) => `Obs ${t.i} (${d(t.dist)}, label ${t.y})`).join(", ") + `. Votes for 1: ${votes}.`],
      ),
      part(`${pre}-i-c`, "(c) Predicted class", 5, "State the predicted class.", [step("cls", "Class by majority of the 3", T(`${cls}|class ${cls}|${P.labels[cls]}`), undefined, "0 or 1")], [
        `${votes} of 3 neighbours are 1, so the prediction is ${cls} (${P.labels[cls]}).`,
      ]),
    ],
  };
}

/* J. Linear regression by gradient descent */
export type JParams = { xDesc: string; yDesc: string; x: number[]; y: number[]; w: number; b: number; eta: number };
export function optJ(P: JParams, pre: string): Q4Option {
  const xs = P.x;
  const ys = P.y;
  const eta = P.eta;
  let w = P.w;
  let b = P.b;
  const st: Q4Step[] = [];
  const rv: string[] = [];
  for (let e = 1; e <= 3; e++) {
    const yh = xs.map((x) => w * x + b);
    const err = yh.map((v, i) => v - ys[i]);
    const J = mean(err.map((v) => v * v));
    const dw = 2 * mean(err.map((v, i) => v * xs[i]));
    const db = 2 * mean(err);
    const wn = w - eta * dw;
    const bn = b - eta * db;
    const grp = `Epoch ${e}`;
    st.push(
      step(`e${e}-j`, "J = (1/n)·Σ(ŷ − y)² with the current w and b", N(J), grp),
      step(`e${e}-dw`, "∂J/∂w = (2/n)·Σ(ŷ − y)·x", N(dw), grp),
      step(`e${e}-db`, "∂J/∂b = (2/n)·Σ(ŷ − y)", N(db), grp),
      step(`e${e}-w`, "w(new) = w − η·∂J/∂w", N(wn), grp),
      step(`e${e}-b`, "b(new) = b − η·∂J/∂b", N(bn), grp),
    );
    rv.push(`Epoch ${e}: ŷ = (${yh.map((v) => d(v)).join(", ")}). J = ${d(J)}, ∂J/∂w = ${d(dw)}, ∂J/∂b = ${d(db)}, w = ${d(wn)}, b = ${d(bn)}.`);
    w = wn;
    b = bn;
  }
  const Jf = mean(xs.map((x, i) => (w * x + b - ys[i]) ** 2));
  const y1 = w * xs[0] + b;
  const pairs = xs.map((x, i) => `(${g(x)}, ${g(ys[i])})`).join(", ");
  return {
    letter: "J",
    title: "Linear regression by gradient descent",
    intro: [
      `Fit ŷ = w·x + b to the first four rows with x = ${P.xDesc} and y = ${P.yDesc}. The pairs are ${pairs}. Start at w = ${g(P.w)}, b = ${g(P.b)} with η = ${g(eta)}. Use full-batch gradient descent on J = (1/n)Σ(ŷ − y)² for three epochs.`,
    ],
    parts: [
      part(`${pre}-j-a`, "(a) Three epochs", 20, "For each epoch, compute J, both gradients, and the new w and b.", st, rv, [
        "Predict all four rows first, then form the errors ŷ − y. Every quantity uses those same errors.",
        "The 2/n comes from the square in J. Do not drop it.",
        "Update w and b together from the old values.",
      ]),
      part(`${pre}-j-b`, "(b) Result", 5, "With the final w and b, compute J again and predict y for observation 1.", [step("jf", "J after three updates", N(Jf)), step("y1", "ŷ for observation 1", N(y1))], [
        `Final w = ${d(w)}, b = ${d(b)}. J = ${d(Jf)}, lower than the starting J. Observation 1: ŷ = ${d(y1)} against y = ${g(ys[0])}.`,
      ]),
    ],
  };
}
