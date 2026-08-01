export type PaymentStatus = "paid" | "partial" | "pending" | "cancelled"

export function computeTotal(input: {
  rentAmount: number
  electricityBill: number
  lateFee: number
  discount: number
}): number {
  return round2(
    input.rentAmount + input.electricityBill + input.lateFee - input.discount
  )
}

export function computeRemaining(total: number, amountPaid: number): number {
  return round2(total - amountPaid)
}

/** Cancelled is a manual override and is never derived here. */
export function computePaymentStatus(
  total: number,
  amountPaid: number
): Exclude<PaymentStatus, "cancelled"> {
  if (amountPaid <= 0) return "pending"
  if (amountPaid >= total) return "paid"
  return "partial"
}

function round2(value: number): number {
  return Math.round(value * 100) / 100
}
