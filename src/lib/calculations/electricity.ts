export function computeUnitsConsumed(
  previousReading: number,
  currentReading: number
): number {
  return round2(currentReading - previousReading)
}

export function computeElectricityBill(
  unitsConsumed: number,
  pricePerUnit: number
): number {
  return round2(unitsConsumed * pricePerUnit)
}

function round2(value: number): number {
  return Math.round(value * 100) / 100
}
