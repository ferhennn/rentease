import "server-only"
import type { SupabaseClient } from "@supabase/supabase-js"
import type { Database } from "@/lib/supabase/database.types"
import { MOCK_MODE } from "@/lib/mock/mode"
import { payments as mockPayments, tenants as mockTenants } from "@/lib/mock/store"

export type Payment = Database["public"]["Tables"]["payments"]["Row"]
export type PaymentWithTenant = Payment & {
  tenants: { id: string; full_name: string; room_number: string } | null
}

function withMockTenant(payment: Payment): PaymentWithTenant {
  const tenant = mockTenants.find((t) => t.id === payment.tenant_id)
  return {
    ...payment,
    tenants: tenant
      ? { id: tenant.id, full_name: tenant.full_name, room_number: tenant.room_number }
      : null,
  }
}

export async function getPaymentForMonth(
  supabase: SupabaseClient<Database>,
  tenantId: string,
  month: number,
  year: number
): Promise<Payment | null> {
  if (MOCK_MODE) {
    return (
      mockPayments.find(
        (p) => p.tenant_id === tenantId && p.month === month && p.year === year
      ) ?? null
    )
  }

  const { data, error } = await supabase
    .from("payments")
    .select("*")
    .eq("tenant_id", tenantId)
    .eq("month", month)
    .eq("year", year)
    .maybeSingle()
  if (error) throw error
  return data
}

export async function listPaymentsForTenant(
  supabase: SupabaseClient<Database>,
  tenantId: string,
  filters: { year?: number; status?: string } = {}
): Promise<Payment[]> {
  if (MOCK_MODE) {
    return mockPayments
      .filter((p) => p.tenant_id === tenantId)
      .filter((p) => !filters.year || p.year === filters.year)
      .filter(
        (p) => !filters.status || filters.status === "all" || p.status === filters.status
      )
      .sort((a, b) => b.year - a.year || b.month - a.month)
  }

  let query = supabase.from("payments").select("*").eq("tenant_id", tenantId)

  if (filters.year) query = query.eq("year", filters.year)
  if (filters.status && filters.status !== "all") {
    query = query.eq("status", filters.status as Payment["status"])
  }

  const { data, error } = await query
    .order("year", { ascending: false })
    .order("month", { ascending: false })
  if (error) throw error
  return data ?? []
}

/** All payments for a given month/year across every tenant of the property — powers the Payments board + dashboard. */
export async function listPaymentsForPropertyMonth(
  supabase: SupabaseClient<Database>,
  propertyId: string,
  month: number,
  year: number
): Promise<PaymentWithTenant[]> {
  if (MOCK_MODE) {
    return mockPayments
      .filter((p) => p.month === month && p.year === year)
      .filter((p) => mockTenants.find((t) => t.id === p.tenant_id)?.property_id === propertyId)
      .map(withMockTenant)
  }

  const { data, error } = await supabase
    .from("payments")
    .select("*, tenants!inner(id, full_name, room_number, property_id)")
    .eq("month", month)
    .eq("year", year)
    .eq("tenants.property_id", propertyId)

  if (error) throw error
  return (data ?? []) as unknown as PaymentWithTenant[]
}
