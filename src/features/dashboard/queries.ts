import "server-only"
import type { SupabaseClient } from "@supabase/supabase-js"
import type { Database } from "@/lib/supabase/database.types"
import { listTenants, type Tenant } from "@/features/tenants/queries"
import { listPaymentsForPropertyMonth, type PaymentWithTenant } from "@/features/payments/queries"
import { listReadingsForPropertyMonth } from "@/features/electricity/queries"
import { listRecentActivity, type ActivityLog } from "@/lib/activity-log"
import { computeTotal } from "@/lib/calculations/payment"

export type DueTenant = {
  tenant: Tenant
  payment: PaymentWithTenant | null
  rentAmount: number
  electricityBill: number
  totalDue: number
  amountDue: number
  isOverdue: boolean
}

export type DashboardData = {
  totalMonthlyRent: number
  totalElectricity: number
  pendingAmount: number
  collectedThisMonth: number
  overdueCount: number
  upcoming: DueTenant[]
  recentActivity: ActivityLog[]
}

export async function getDashboardData(
  supabase: SupabaseClient<Database>,
  propertyId: string
): Promise<DashboardData> {
  const now = new Date()
  const month = now.getMonth() + 1
  const year = now.getFullYear()
  const today = now.getDate()

  const [tenants, payments, readings, recentActivity] = await Promise.all([
    listTenants(supabase, propertyId, { status: "active" }),
    listPaymentsForPropertyMonth(supabase, propertyId, month, year),
    listReadingsForPropertyMonth(supabase, propertyId, month, year),
    listRecentActivity(supabase, 8),
  ])

  const paymentByTenant = new Map(payments.map((p) => [p.tenant_id, p]))
  const readingByTenant = new Map(readings.map((r) => [r.tenant_id, r]))

  const totalMonthlyRent = tenants.reduce((sum, t) => sum + t.monthly_rent, 0)

  let totalElectricity = 0
  let pendingAmount = 0
  let collectedThisMonth = 0

  const upcoming: DueTenant[] = tenants.map((tenant) => {
    const payment = paymentByTenant.get(tenant.id) ?? null
    const reading = readingByTenant.get(tenant.id)
    const rentAmount = payment ? payment.rent_amount : tenant.monthly_rent
    const electricityBill = payment ? payment.electricity_bill : reading?.electricity_bill ?? 0
    const totalDue = payment
      ? payment.total
      : computeTotal({
          rentAmount,
          electricityBill,
          lateFee: 0,
          discount: 0,
        })
    const amountPaid = payment ? payment.amount_paid : 0
    const remaining = totalDue - amountPaid
    const isSettled = payment?.status === "paid" || payment?.status === "cancelled"
    const isOverdue = !isSettled && today > tenant.rent_due_day

    totalElectricity += electricityBill
    collectedThisMonth += amountPaid
    if (!isSettled) pendingAmount += remaining

    return { tenant, payment, rentAmount, electricityBill, totalDue, amountDue: remaining, isOverdue }
  })

  const dueList = upcoming
    .filter((entry) => entry.payment?.status !== "paid" && entry.payment?.status !== "cancelled")
    .sort((a, b) => a.tenant.rent_due_day - b.tenant.rent_due_day)

  const overdueCount = dueList.filter((entry) => entry.isOverdue).length

  return {
    totalMonthlyRent,
    totalElectricity,
    pendingAmount,
    collectedThisMonth,
    overdueCount,
    upcoming: dueList,
    recentActivity,
  }
}
