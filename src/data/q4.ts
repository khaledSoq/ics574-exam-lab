// Question 4 settings for every paper. The engine in src/lib/q4.ts computes the answers.
// Options follow lectures 15 and 17: A logistic, B K-means, C neural net, D least squares,
// E decision tree, F SVM, G PCA, H AdaBoost, I gradient boosting, J ridge, K 2D K-means, L activations.
import { optA, optB, optC, optD, optE, optF, optG, optH, optI, optJ, optK, optL, type Raw } from "@/lib/q4";
import { cityRaw, medRaw } from "./exams";
import { careRaw, freshRaw } from "./practice-tables";

const col = (rows: Raw[], i: number, n = 8) => rows.slice(0, n).map((r) => Number(r[i]));
const pairs = (rows: Raw[], wi: number, ws: number, si: number, ss: number, n = 8) =>
  rows.slice(0, n).map((r) => [Number(r[wi]) / ws, Number(r[si]) / ss] as [number, number]);

/* CityLoop: the doctor's paper has A and B (hand-built in calc.tsx). C to L are extra practice. */
const cr = cityRaw;
export const cityExtra = [
  optC({ record: "the second material row of C203 (Metal)", x1Desc: "Weight kg / 100", x2Desc: "MoistureIndex / 10", x1: 0.4, x2: 0.7, y: 1, w1: 0.3, w2: 0.6, bh: -0.2, w3: 0.8, bo: -0.3, eta: 0.5 }, "cl"),
  optD({ x: col(cr, 11), y: col(cr, 10), xName: "MoistureIndex", yName: "Weight kg", x0: 5, obs: 1 }, "cl"),
  optE({ rows: cr, yIdx: 12, yName: "Rejected", features: [["MaterialName", 9], ["VehicleType", 7]] }, "cl"),
  optF({ x1Desc: "Weight kg / 100", x2Desc: "MoistureIndex / 10", pos: "Rejected", neg: "Accepted", w: [0.5, 6.0], b: -3.2, obs: [{ n: 7, x1: 0.65, x2: 0.6, y: 1 }, { n: 4, x1: 0.55, x2: 0.1, y: -1 }] }, "cl"),
  optG({ x1Desc: "Weight kg / 10", x2Desc: "MoistureIndex", X: pairs(cr, 10, 10, 11, 1), obs: 1 }, "cl"),
  optH({ rows: cr.slice(0, 8), yIdx: 12, yName: "Rejected", stump: "h(x) = +1 if MaterialName = Paper, otherwise −1", h: (r) => (r[9] === "Paper" ? 1 : -1) }, "cl"),
  optI({ x: col(cr, 11, 6), y: col(cr, 10, 6), xName: "MoistureIndex", yName: "Weight kg", t: 5, nu: 0.5 }, "cl"),
  optJ({ x: col(cr, 11), y: col(cr, 10), xName: "MoistureIndex", yName: "Weight kg", lambda: 10, x0: 5 }, "cl"),
  optK({ x1Desc: "MoistureIndex", x2Desc: "Weight kg / 10", pts: pairs(cr, 11, 1, 10, 10), c1Obs: 2, c2Obs: 7 }, "cl"),
  optL({ x1Desc: "Weight kg / 100", x2Desc: "MoistureIndex / 10", a: { label: "row 1 (C201 Paper)", x1: 1.2, x2: 0.8 }, b: { label: "row 4 (C202 Metal)", x1: 0.55, x2: 0.1 }, w1: -0.5, w2: 2.0, bias: -0.6, leak: 0.01 }, "cl"),
];

/* MedChain: A to F are hand-built in calc.tsx. G is rebuilt from the table; H to L are new. */
const mr = medRaw;
export const medExtra = [
  optG({ x1Desc: "BatchWeight_kg / 100", x2Desc: "ThermalRiskScore", X: pairs(mr, 11, 100, 12, 1), obs: 1 }, "med"),
  optH({ rows: mr, yIdx: 13, yName: "Spoiled", stump: "h(x) = +1 if ThermalRiskScore ≥ 7, otherwise −1", h: (r) => (Number(r[12]) >= 7 ? 1 : -1) }, "med"),
  optI({ x: col(mr, 12, 6), y: col(mr, 11, 6), xName: "ThermalRiskScore", yName: "BatchWeight_kg", t: 5, nu: 0.5 }, "med"),
  optJ({ x: col(mr, 12), y: col(mr, 11), xName: "ThermalRiskScore", yName: "BatchWeight_kg", lambda: 20, x0: 5 }, "med"),
  optK({ x1Desc: "ThermalRiskScore", x2Desc: "BatchWeight_kg / 100", pts: pairs(mr, 12, 1, 11, 100), c1Obs: 2, c2Obs: 3 }, "med"),
  optL({ x1Desc: "BatchWeight_kg / 1000", x2Desc: "ThermalRiskScore / 10", a: { label: "Obs 1 (S501 Vaccine)", x1: 0.18, x2: 0.82 }, b: { label: "Obs 4 (S502 Saline)", x1: 0.52, x2: 0.18 }, w1: -1.0, w2: 2.0, bias: -0.5, leak: 0.01 }, "med"),
];

/* FreshCart practice paper */
const fr = freshRaw;
const freshLab = { 1: "returned", 0: "kept" };
export const freshQ4 = [
  optA({ record: "the first product record for O301", recordShort: "O301, first row (Milk)", scoreName: "TempExposure", yName: "Returned", score: 1, y: 0, w: 0.5, b: 0.2, eta: 0.6, labels: freshLab }, "fc"),
  optB({ scoreName: "TempExposure", values: col(fr, 11), m1: 2, m2: 8 }, "fc"),
  optC({ record: "the first product row of O302 (Chicken)", x1Desc: "Weight kg / 10", x2Desc: "TempExposure / 10", x1: 0.9, x2: 0.6, y: 1, w1: -0.4, w2: 0.7, bh: 0.1, w3: 0.6, bo: 0.2, eta: 0.8 }, "fc"),
  optD({ x: col(fr, 11), y: col(fr, 10), xName: "TempExposure", yName: "Weight kg", x0: 4, obs: 3 }, "fc"),
  optE({ rows: fr, yIdx: 12, yName: "Returned", features: [["ProductName", 9], ["CourierType", 7]] }, "fc"),
  optF({ x1Desc: "Weight kg / 10", x2Desc: "TempExposure / 10", pos: "Returned", neg: "Kept", w: [0.8, 7.0], b: -4.4, obs: [{ n: 5, x1: 0.7, x2: 0.5, y: 1 }, { n: 6, x1: 1.2, x2: 0.4, y: -1 }] }, "fc"),
  optG({ x1Desc: "Weight kg", x2Desc: "TempExposure", X: pairs(fr, 10, 1, 11, 1), obs: 3 }, "fc"),
  optH({ rows: fr.slice(0, 8), yIdx: 12, yName: "Returned", stump: "h(x) = +1 if CourierType = Car, otherwise −1", h: (r) => (r[7] === "Car" ? 1 : -1) }, "fc"),
  optI({ x: col(fr, 11, 6), y: col(fr, 10, 6), xName: "TempExposure", yName: "Weight kg", t: 5, nu: 0.5 }, "fc"),
  optJ({ x: col(fr, 11), y: col(fr, 10), xName: "TempExposure", yName: "Weight kg", lambda: 5, x0: 4 }, "fc"),
  optK({ x1Desc: "TempExposure", x2Desc: "Weight kg", pts: pairs(fr, 11, 1, 10, 1), c1Obs: 1, c2Obs: 5 }, "fc"),
  optL({ x1Desc: "Weight kg / 10", x2Desc: "TempExposure / 10", a: { label: "row 3 (O302 Chicken)", x1: 0.9, x2: 0.6 }, b: { label: "row 1 (O301 Milk)", x1: 0.4, x2: 0.1 }, w1: 0.4, w2: 1.5, bias: -0.8, leak: 0.01 }, "fc"),
];

/* CareLab practice paper */
const ca = careRaw;
const careLab = { 1: "invalid", 0: "valid" };
export const careQ4 = [
  optA({ record: "the second test record for V402", recordShort: "V402, second row (Blood count)", scoreName: "DelayScore", yName: "Invalid", score: 6, y: 1, w: -0.2, b: 0.1, eta: 0.5, labels: careLab }, "cr"),
  optB({ scoreName: "DelayScore", values: col(ca, 11), m1: 3, m2: 7 }, "cr"),
  optC({ record: "the second test row of V401 (Glucose)", x1Desc: "Volume ml / 10", x2Desc: "DelayScore / 10", x1: 0.3, x2: 0.5, y: 0, w1: 0.5, w2: 0.4, bh: 0.1, w3: 0.9, bo: 0.2, eta: 0.5 }, "cr"),
  optD({ x: col(ca, 11), y: col(ca, 10), xName: "DelayScore", yName: "Volume ml", x0: 6, obs: 6 }, "cr"),
  optE({ rows: ca, yIdx: 12, yName: "Invalid", features: [["TestName", 9], ["CourierType", 7]] }, "cr"),
  optF({ x1Desc: "Volume ml / 10", x2Desc: "DelayScore / 10", pos: "Invalid", neg: "Valid", w: [1.5, 6.0], b: -4.0, obs: [{ n: 3, x1: 1.0, x2: 0.7, y: 1 }, { n: 2, x1: 0.3, x2: 0.5, y: -1 }] }, "cr"),
  optG({ x1Desc: "Volume ml", x2Desc: "DelayScore", X: pairs(ca, 10, 1, 11, 1), obs: 6 }, "cr"),
  optH({ rows: ca.slice(0, 8), yIdx: 12, yName: "Invalid", stump: "h(x) = −1 if TestName = Glucose, otherwise +1", h: (r) => (r[9] === "Glucose" ? -1 : 1) }, "cr"),
  optI({ x: col(ca, 11, 6), y: col(ca, 10, 6), xName: "DelayScore", yName: "Volume ml", t: 7, nu: 0.5 }, "cr"),
  optJ({ x: col(ca, 11), y: col(ca, 10), xName: "DelayScore", yName: "Volume ml", lambda: 8, x0: 6 }, "cr"),
  optK({ x1Desc: "DelayScore", x2Desc: "Volume ml", pts: pairs(ca, 11, 1, 10, 1), c1Obs: 8, c2Obs: 1 }, "cr"),
  optL({ x1Desc: "Volume ml / 10", x2Desc: "DelayScore / 10", a: { label: "row 6 (V403 Urine culture)", x1: 0.8, x2: 0.9 }, b: { label: "row 5 (V403 Glucose)", x1: 0.2, x2: 0.2 }, w1: 0.6, w2: 1.2, bias: -1.0, leak: 0.01 }, "cr"),
];
