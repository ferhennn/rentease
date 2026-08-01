import { formatCurrency } from "@/lib/format"

/** wa.me needs the full international number, digits only, no leading zero or +. Assumes India (91) for bare 10-digit numbers. */
export function toWhatsAppNumber(phone: string): string {
  const digits = phone.replace(/\D/g, "")
  if (digits.length === 10) return `91${digits}`
  return digits
}

export function buildWhatsAppLink(phone: string, message: string): string {
  return `https://wa.me/${toWhatsAppNumber(phone)}?text=${encodeURIComponent(message)}`
}

type ReminderParams = {
  tenantName: string
  monthYear: string
  rent: number
  electricity: number
  total: number
  dueDateLabel: string
}

export function buildPendingMessage(p: ReminderParams): string {
  return `Hello ${p.tenantName},

This is a reminder regarding your rent for ${p.monthYear}.

Room Rent: ${formatCurrency(p.rent)}
Electricity: ${formatCurrency(p.electricity)}
Total Due: ${formatCurrency(p.total)}

Due Date: ${p.dueDateLabel}

Please make the payment at your earliest convenience.

Thank you.`
}

export function buildPaidMessage(p: ReminderParams): string {
  return `Hello ${p.tenantName},

Thank you for your payment.

We have received your payment for ${p.monthYear}.

Rent: ${formatCurrency(p.rent)}
Electricity: ${formatCurrency(p.electricity)}
Total: ${formatCurrency(p.total)}

Thank you.`
}

export function buildPartialMessage(
  p: ReminderParams & { amountPaid: number; remaining: number }
): string {
  return `Hello ${p.tenantName},

We have received ${formatCurrency(p.amountPaid)} for ${p.monthYear}.

Remaining balance: ${formatCurrency(p.remaining)}

Please complete the remaining payment.

Thank you.`
}
