import type { DataColumn, DataRow } from "@/components/exam/ui";

export const cityColumns: DataColumn[] = [
  { key: "id", label: "Collection ID" },
  { key: "date", label: "Date" },
  { key: "fid", label: "Facility ID" },
  { key: "fname", label: "Facility name" },
  { key: "zid", label: "Zone ID" },
  { key: "zname", label: "Zone name" },
  { key: "vid", label: "Vehicle ID" },
  { key: "vtype", label: "Vehicle type" },
  { key: "code", label: "Material code" },
  { key: "material", label: "Material name" },
  { key: "weight", label: "Weight kg" },
  { key: "moisture", label: "Moisture" },
  { key: "rejected", label: "Rejected" },
];

export const cityRaw: (string | number)[][] = [
  ["C201", "12/11/26", "F11", "Riverside Centre", "Z1", "East", "V04", "Electric van", "P01", "Paper", 120, 8, 1],
  ["C201", "12/11/26", "F11", "Riverside Centre", "Z1", "East", "V04", "Electric van", "G02", "Glass", 90, 2, 0],
  ["C202", "12/11/26", "F12", "Hill Depot", "Z2", "North", "V07", "Diesel truck", "P01", "Paper", 80, 3, 0],
  ["C202", "12/11/26", "F12", "Hill Depot", "Z2", "North", "V07", "Diesel truck", "M03", "Metal", 55, 1, 0],
  ["C203", "13/11/26", "F11", "Riverside Centre", "Z1", "East", "V07", "Diesel truck", "G02", "Glass", 70, 4, 0],
  ["C203", "13/11/26", "F11", "Riverside Centre", "Z1", "East", "V07", "Diesel truck", "M03", "Metal", 40, 7, 1],
  ["C204", "13/11/26", "F13", "Market Hub", "Z1", "East", "V04", "Electric van", "P01", "Paper", 65, 6, 1],
  ["C204", "13/11/26", "F13", "Market Hub", "Z1", "East", "V04", "Electric van", "G02", "Glass", 50, 2, 0],
  ["C205", "14/11/26", "F14", "Lakeside Centre", "Z3", "West", "V09", "Hybrid truck", "P01", "Paper", 110, 4, 0],
  ["C205", "14/11/26", "F14", "Lakeside Centre", "Z3", "West", "V09", "Hybrid truck", "M03", "Metal", 45, 2, 0],
  ["C206", "14/11/26", "F12", "Hill Depot", "Z2", "North", "V04", "Electric van", "G02", "Glass", 95, 5, 0],
  ["C206", "14/11/26", "F12", "Hill Depot", "Z2", "North", "V04", "Electric van", "M03", "Metal", 60, 8, 1],
  ["C207", "15/11/26", "F13", "Market Hub", "Z1", "East", "V09", "Hybrid truck", "P01", "Paper", 75, 9, 1],
  ["C207", "15/11/26", "F13", "Market Hub", "Z1", "East", "V09", "Hybrid truck", "M03", "Metal", 35, 3, 0],
  ["C208", "15/11/26", "F14", "Lakeside Centre", "Z3", "West", "V07", "Diesel truck", "G02", "Glass", 80, 6, 1],
  ["C208", "15/11/26", "F14", "Lakeside Centre", "Z3", "West", "V07", "Diesel truck", "P01", "Paper", 100, 2, 0],
];

export const cityRows: DataRow[] = cityRaw.map((row) => ({
  id: row[0],
  date: row[1],
  fid: row[2],
  fname: row[3],
  zid: row[4],
  zname: row[5],
  vid: row[6],
  vtype: row[7],
  code: row[8],
  material: row[9],
  weight: row[10],
  moisture: row[11],
  rejected: row[12],
})) as DataRow[];

export const medColumns: DataColumn[] = [
  { key: "obs", label: "Obs" },
  { key: "sid", label: "Shipment ID" },
  { key: "date", label: "Dispatch date" },
  { key: "hid", label: "Hub ID" },
  { key: "hname", label: "Hub name" },
  { key: "rid", label: "Region ID" },
  { key: "rname", label: "Region" },
  { key: "fid", label: "Fleet ID" },
  { key: "ftype", label: "Fleet type" },
  { key: "drug", label: "Drug code" },
  { key: "cat", label: "Drug category" },
  { key: "weight", label: "Weight kg" },
  { key: "risk", label: "Thermal risk" },
  { key: "spoiled", label: "Spoiled" },
];

export const medRaw: (string | number)[][] = [
  [1, "S501", "2026-11-02", "H01", "Central Hub", "R01", "Riyadh", "F11", "FridgeVan", "D01", "Vaccine", 180, 8.2, 1],
  [2, "S501", "2026-11-02", "H01", "Central Hub", "R01", "Riyadh", "F11", "FridgeVan", "D02", "Insulin", 240, 2.4, 0],
  [3, "S502", "2026-11-03", "H02", "Gulf Hub", "R02", "Eastern", "F22", "HeavyReefer", "D03", "Biologic", 410, 6.5, 1],
  [4, "S502", "2026-11-03", "H02", "Gulf Hub", "R02", "Eastern", "F22", "HeavyReefer", "D04", "Saline", 520, 1.8, 0],
  [5, "S503", "2026-11-04", "H01", "Central Hub", "R01", "Riyadh", "F22", "HeavyReefer", "D01", "Vaccine", 360, 7.6, 1],
  [6, "S503", "2026-11-04", "H01", "Central Hub", "R01", "Riyadh", "F22", "HeavyReefer", "D02", "Insulin", 290, 3.1, 0],
  [7, "S504", "2026-11-05", "H03", "RedSea Hub", "R03", "Western", "F11", "FridgeVan", "D03", "Biologic", 330, 4.8, 0],
  [8, "S504", "2026-11-05", "H03", "RedSea Hub", "R03", "Western", "F11", "FridgeVan", "D01", "Vaccine", 210, 8.8, 1],
];

export const medRows: DataRow[] = medRaw.map((row) => ({
  obs: row[0],
  sid: row[1],
  date: row[2],
  hid: row[3],
  hname: row[4],
  rid: row[5],
  rname: row[6],
  fid: row[7],
  ftype: row[8],
  drug: row[9],
  cat: row[10],
  weight: row[11],
  risk: row[12],
  spoiled: row[13],
})) as DataRow[];
