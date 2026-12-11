// Question 4 settings for every paper. The engine in src/lib/q4.ts computes the answers.
import { optA, optB, optC, optD, optE, optF, optG, optH, optI, optJ, type Raw } from "@/lib/q4";
import { cityRaw, medRaw } from "./exams";
import { careRaw, freshRaw } from "./practice-tables";

const col = (rows: Raw[], i: number, n = 8) => rows.slice(0, n).map((r) => Number(r[i]));
const pts = (rows: Raw[], wi: number, ws: number, si: number, ss: number, yi: number, n = 8) =>
  rows.slice(0, n).map((r) => [Number(r[wi]) / ws, Number(r[si]) / ss, Number(r[yi])] as [number, number, number]);
const pairs = (rows: Raw[], wi: number, ws: number, si: number, ss: number, n = 8) =>
  rows.slice(0, n).map((r) => [Number(r[wi]) / ws, Number(r[si]) / ss] as [number, number]);

/* CityLoop: the doctor's paper has A and B. C to J are extra practice on the same table. */
const cr = cityRaw;
const cityLab = { 1: "rejected", 0: "accepted" };
export const cityExtra = [
  optC({ record: "the second material row of C203 (Metal)", x1Desc: "Weight kg / 100", x2Desc: "MoistureIndex / 10", x1: 0.4, x2: 0.7, y: 1, w1: 0.3, w2: 0.6, bh: -0.2, w3: 0.8, bo: -0.3, eta: 0.5 }, "cl"),
  optD({ x: col(cr, 11), y: col(cr, 10), xName: "MoistureIndex", yName: "Weight kg", x0: 5, obs: 1 }, "cl"),
  optE({ rows: cr, yIdx: 12, yName: "Rejected", features: [["MaterialName", 9], ["VehicleType", 7]] }, "cl"),
  optF({ x1Desc: "Weight kg / 100", x2Desc: "MoistureIndex / 10", pos: "Rejected", neg: "Accepted", w: [0.5, 6.0], b: -3.2, obs: [{ n: 7, x1: 0.65, x2: 0.6, y: 1 }, { n: 4, x1: 0.55, x2: 0.1, y: -1 }] }, "cl"),
  optG({ x1Desc: "Weight kg / 10", x2Desc: "MoistureIndex", X: pairs(cr, 10, 10, 11, 1), obs: 1 }, "cl"),
  optH({ rows: cr, yIdx: 12, yName: "Rejected", labels: cityLab, query: [["MaterialName", 9, "Paper"], ["VehicleType", 7, "Electric van"]] }, "cl"),
  optI({ x1Desc: "Weight kg / 100", x2Desc: "MoistureIndex / 10", pts: pts(cr, 10, 100, 11, 10, 12), q: [0.7, 0.5], yName: "Rejected", labels: cityLab }, "cl"),
  optJ({ xDesc: "MoistureIndex / 10", yDesc: "Weight kg / 100", x: col(cr, 11, 4).map((v) => v / 10), y: col(cr, 10, 4).map((v) => v / 100), w: 0, b: 0, eta: 0.5 }, "cl"),
];

/* MedChain: A to F are hand-built in calc.tsx. G is rebuilt from the table; H to J are new. */
const mr = medRaw;
const medLab = { 1: "spoiled", 0: "accepted" };
export const medExtra = [
  optG({ x1Desc: "BatchWeight_kg / 100", x2Desc: "ThermalRiskScore", X: pairs(mr, 11, 100, 12, 1), obs: 1 }, "med"),
  optH({ rows: mr, yIdx: 13, yName: "Spoiled", labels: medLab, laplace: true, query: [["DrugCategory", 10, "Vaccine"], ["FleetType", 8, "HeavyReefer"]] }, "med"),
  optI({ x1Desc: "BatchWeight_kg / 1000", x2Desc: "ThermalRiskScore / 10", pts: pts(mr, 11, 1000, 12, 10, 13), q: [0.3, 0.6], yName: "Spoiled", labels: medLab }, "med"),
  optJ({ xDesc: "ThermalRiskScore / 10", yDesc: "BatchWeight_kg / 1000", x: col(mr, 12, 4).map((v) => v / 10), y: col(mr, 11, 4).map((v) => v / 1000), w: 0, b: 0, eta: 0.5 }, "med"),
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
  optH({ rows: fr, yIdx: 12, yName: "Returned", labels: freshLab, query: [["ProductName", 9, "Chicken"], ["CourierType", 7, "Bike"]] }, "fc"),
  optI({ x1Desc: "Weight kg / 10", x2Desc: "TempExposure / 10", pts: pts(fr, 10, 10, 11, 10, 12), q: [0.6, 0.5], yName: "Returned", labels: freshLab }, "fc"),
  optJ({ xDesc: "TempExposure / 10", yDesc: "Weight kg / 10", x: col(fr, 11, 4).map((v) => v / 10), y: col(fr, 10, 4).map((v) => v / 10), w: 0, b: 0, eta: 0.5 }, "fc"),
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
  optH({ rows: ca, yIdx: 12, yName: "Invalid", labels: careLab, query: [["TestName", 9, "Urine culture"], ["CourierType", 7, "Car"]] }, "cr"),
  optI({ x1Desc: "Volume ml / 10", x2Desc: "DelayScore / 10", pts: pts(ca, 10, 10, 11, 10, 12), q: [0.5, 0.6], yName: "Invalid", labels: careLab }, "cr"),
  optJ({ xDesc: "DelayScore / 10", yDesc: "Volume ml / 10", x: col(ca, 11, 4).map((v) => v / 10), y: col(ca, 10, 4).map((v) => v / 10), w: 0, b: 0, eta: 0.5 }, "cr"),
];
