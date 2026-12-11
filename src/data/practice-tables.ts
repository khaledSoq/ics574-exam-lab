import type { DataColumn, DataRow } from "@/components/exam/ui";

type Raw = (string | number)[];

function columns(labels: string[]): DataColumn[] {
  return labels.map((label, i) => ({ key: `c${i}`, label }));
}
function rows(raw: Raw[]): DataRow[] {
  return raw.map((row) => Object.fromEntries(row.map((v, i) => [`c${i}`, v])));
}

export const freshRaw: Raw[] = [
  ["O301", "01/12/26", "S21", "Corniche Store", "K1", "Khobar", "R05", "Bike", "D01", "Milk", 4, 1, 0],
  ["O301", "01/12/26", "S21", "Corniche Store", "K1", "Khobar", "R05", "Bike", "V02", "Lettuce", 3, 3, 0],
  ["O302", "01/12/26", "S22", "Garden Store", "K2", "Dammam", "R08", "Car", "C03", "Chicken", 9, 6, 1],
  ["O302", "01/12/26", "S22", "Garden Store", "K2", "Dammam", "R08", "Car", "D01", "Milk", 6, 3, 0],
  ["O303", "02/12/26", "S23", "Harbour Store", "K1", "Khobar", "R11", "Van", "V02", "Lettuce", 7, 5, 1],
  ["O303", "02/12/26", "S23", "Harbour Store", "K1", "Khobar", "R11", "Van", "C03", "Chicken", 12, 4, 0],
  ["O304", "02/12/26", "S21", "Corniche Store", "K1", "Khobar", "R08", "Car", "C03", "Chicken", 8, 7, 1],
  ["O304", "02/12/26", "S21", "Corniche Store", "K1", "Khobar", "R08", "Car", "V02", "Lettuce", 5, 2, 0],
  ["O305", "03/12/26", "S24", "Oasis Store", "K3", "Dhahran", "R05", "Bike", "C03", "Chicken", 5, 8, 1],
  ["O305", "03/12/26", "S24", "Oasis Store", "K3", "Dhahran", "R05", "Bike", "D01", "Milk", 3, 2, 0],
  ["O306", "03/12/26", "S22", "Garden Store", "K2", "Dammam", "R11", "Van", "D01", "Milk", 10, 6, 0],
  ["O306", "03/12/26", "S22", "Garden Store", "K2", "Dammam", "R11", "Van", "V02", "Lettuce", 6, 1, 0],
  ["O307", "04/12/26", "S23", "Harbour Store", "K1", "Khobar", "R05", "Bike", "D01", "Milk", 4, 9, 1],
  ["O307", "04/12/26", "S23", "Harbour Store", "K1", "Khobar", "R05", "Bike", "C03", "Chicken", 6, 4, 0],
  ["O308", "04/12/26", "S24", "Oasis Store", "K3", "Dhahran", "R08", "Car", "V02", "Lettuce", 4, 5, 0],
  ["O308", "04/12/26", "S24", "Oasis Store", "K3", "Dhahran", "R08", "Car", "C03", "Chicken", 7, 3, 0],
];

export const careRaw: Raw[] = [
  ["V401", "08/12/26", "C31", "Al Noor Clinic", "R1", "North", "K02", "Motorbike", "B01", "Blood count", 4, 2, 0],
  ["V401", "08/12/26", "C31", "Al Noor Clinic", "R1", "North", "K02", "Motorbike", "G02", "Glucose", 3, 5, 0],
  ["V402", "08/12/26", "C32", "Palm Clinic", "R2", "South", "K05", "Car", "U03", "Urine culture", 10, 7, 1],
  ["V402", "08/12/26", "C32", "Palm Clinic", "R2", "South", "K05", "Car", "B01", "Blood count", 4, 6, 1],
  ["V403", "09/12/26", "C33", "Bay Clinic", "R1", "North", "K09", "Van", "G02", "Glucose", 2, 2, 0],
  ["V403", "09/12/26", "C33", "Bay Clinic", "R1", "North", "K09", "Van", "U03", "Urine culture", 8, 9, 1],
  ["V404", "09/12/26", "C31", "Al Noor Clinic", "R1", "North", "K05", "Car", "B01", "Blood count", 3, 7, 1],
  ["V404", "09/12/26", "C31", "Al Noor Clinic", "R1", "North", "K05", "Car", "G02", "Glucose", 2, 1, 0],
  ["V405", "10/12/26", "C34", "Ridge Clinic", "R3", "Central", "K02", "Motorbike", "U03", "Urine culture", 6, 4, 0],
  ["V405", "10/12/26", "C34", "Ridge Clinic", "R3", "Central", "K02", "Motorbike", "B01", "Blood count", 5, 8, 1],
  ["V406", "10/12/26", "C32", "Palm Clinic", "R2", "South", "K09", "Van", "G02", "Glucose", 3, 3, 0],
  ["V406", "10/12/26", "C32", "Palm Clinic", "R2", "South", "K09", "Van", "U03", "Urine culture", 9, 6, 0],
  ["V407", "11/12/26", "C33", "Bay Clinic", "R1", "North", "K02", "Motorbike", "B01", "Blood count", 4, 1, 0],
  ["V407", "11/12/26", "C33", "Bay Clinic", "R1", "North", "K02", "Motorbike", "G02", "Glucose", 2, 5, 1],
  ["V408", "11/12/26", "C34", "Ridge Clinic", "R3", "Central", "K05", "Car", "U03", "Urine culture", 7, 8, 1],
  ["V408", "11/12/26", "C34", "Ridge Clinic", "R3", "Central", "K05", "Car", "B01", "Blood count", 3, 2, 0],
];

export const freshColumns = columns([
  "Order ID", "Date", "Store ID", "Store name", "City ID", "City", "Courier ID", "Courier type",
  "Product code", "Product name", "Weight kg", "TempExposure", "Returned",
]);
export const freshRows = rows(freshRaw);

export const careColumns = columns([
  "Visit ID", "Date", "Clinic ID", "Clinic name", "Region ID", "Region", "Courier ID", "Courier type",
  "Test code", "Test name", "Volume ml", "DelayScore", "Invalid",
]);
export const careRows = rows(careRaw);
