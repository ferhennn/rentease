import "server-only"
import type { SupabaseClient } from "@supabase/supabase-js"
import type { Database } from "@/lib/supabase/database.types"
import { MOCK_MODE } from "@/lib/mock/mode"
import { tenants as mockTenants } from "@/lib/mock/store"

export type Tenant = Database["public"]["Tables"]["tenants"]["Row"]
export type TenantStatusFilter = "all" | "active" | "inactive" | "archived"

export async function listTenants(
  supabase: SupabaseClient<Database>,
  propertyId: string,
  filters: { search?: string; status?: TenantStatusFilter } = {}
): Promise<Tenant[]> {
  if (MOCK_MODE) {
    const term = filters.search?.trim().toLowerCase()
    return mockTenants
      .filter((t) => t.property_id === propertyId)
      .filter((t) =>
        !filters.status || filters.status === "all"
          ? t.status !== "archived"
          : t.status === filters.status
      )
      .filter(
        (t) =>
          !term ||
          t.full_name.toLowerCase().includes(term) ||
          t.room_number.toLowerCase().includes(term) ||
          t.phone.toLowerCase().includes(term)
      )
      .sort((a, b) => a.room_number.localeCompare(b.room_number))
  }

  let query = supabase
    .from("tenants")
    .select("*")
    .eq("property_id", propertyId)

  if (!filters.status || filters.status === "all") {
    query = query.neq("status", "archived")
  } else {
    query = query.eq("status", filters.status)
  }

  if (filters.search && filters.search.trim()) {
    const term = filters.search.trim()
    query = query.or(
      `full_name.ilike.%${term}%,room_number.ilike.%${term}%,phone.ilike.%${term}%`
    )
  }

  const { data, error } = await query.order("room_number", { ascending: true })
  if (error) throw error
  return data ?? []
}

export async function getTenantById(
  supabase: SupabaseClient<Database>,
  id: string
): Promise<Tenant | null> {
  if (MOCK_MODE) {
    return mockTenants.find((t) => t.id === id) ?? null
  }

  const { data, error } = await supabase
    .from("tenants")
    .select("*")
    .eq("id", id)
    .maybeSingle()
  if (error) throw error
  return data
}
