import { format, parseISO } from "date-fns"

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
})

export function formatCurrency(amount: number): string {
  return currencyFormatter.format(amount)
}

export const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
]

export function getMonthName(month: number): string {
  return MONTH_NAMES[month - 1] ?? ""
}

export function formatMonthYear(month: number, year: number): string {
  return `${getMonthName(month)} ${year}`
}

export function formatDate(date: string | Date, pattern = "dd MMM yyyy"): string {
  const parsed = typeof date === "string" ? parseISO(date) : date
  return format(parsed, pattern)
}
