import "server-only"
import type { SupabaseClient } from "@supabase/supabase-js"
import type { Database } from "@/lib/supabase/database.types"
import { MOCK_MODE } from "@/lib/mock/mode"
import {
  readings as mockReadings,
  tenants as mockTenants,
  meterImages as mockMeterImages,
} from "@/lib/mock/store"

export type ElectricityReading =
  Database["public"]["Tables"]["electricity_readings"]["Row"]
export type ReadingWithTenant = ElectricityReading & {
  tenants: { id: string; full_name: string; room_number: string } | null
}
export type MeterImage = Database["public"]["Tables"]["meter_images"]["Row"] & {
  url: string | null
}

export async function getReadingForMonth(
  supabase: SupabaseClient<Database>,
  tenantId: string,
  month: number,
  year: number
): Promise<ElectricityReading | null> {
  if (MOCK_MODE) {
    return (
      mockReadings.find(
        (r) => r.tenant_id === tenantId && r.month === month && r.year === year
      ) ?? null
    )
  }

  const { data, error } = await supabase
    .from("electricity_readings")
    .select("*")
    .eq("tenant_id", tenantId)
    .eq("month", month)
    .eq("year", year)
    .maybeSingle()
  if (error) throw error
  return data
}

/** Most recent reading for a tenant — used to auto-fill "previous reading" on a new entry. */
export async function getLatestReading(
  supabase: SupabaseClient<Database>,
  tenantId: string
): Promise<ElectricityReading | null> {
  if (MOCK_MODE) {
    const sorted = mockReadings
      .filter((r) => r.tenant_id === tenantId)
      .sort((a, b) => b.year - a.year || b.month - a.month)
    return sorted[0] ?? null
  }

  const { data, error } = await supabase
    .from("electricity_readings")
    .select("*")
    .eq("tenant_id", tenantId)
    .order("year", { ascending: false })
    .order("month", { ascending: false })
    .limit(1)
    .maybeSingle()
  if (error) throw error
  return data
}

export async function listReadingsForTenant(
  supabase: SupabaseClient<Database>,
  tenantId: string
): Promise<ElectricityReading[]> {
  if (MOCK_MODE) {
    return mockReadings
      .filter((r) => r.tenant_id === tenantId)
      .sort((a, b) => b.year - a.year || b.month - a.month)
  }

  const { data, error } = await supabase
    .from("electricity_readings")
    .select("*")
    .eq("tenant_id", tenantId)
    .order("year", { ascending: false })
    .order("month", { ascending: false })
  if (error) throw error
  return data ?? []
}

export async function listReadingsForPropertyMonth(
  supabase: SupabaseClient<Database>,
  propertyId: string,
  month: number,
  year: number
): Promise<ReadingWithTenant[]> {
  if (MOCK_MODE) {
    return mockReadings
      .filter((r) => r.month === month && r.year === year)
      .filter((r) => mockTenants.find((t) => t.id === r.tenant_id)?.property_id === propertyId)
      .map((r) => {
        const tenant = mockTenants.find((t) => t.id === r.tenant_id)
        return {
          ...r,
          tenants: tenant
            ? { id: tenant.id, full_name: tenant.full_name, room_number: tenant.room_number }
            : null,
        }
      })
  }

  const { data, error } = await supabase
    .from("electricity_readings")
    .select("*, tenants!inner(id, full_name, room_number, property_id)")
    .eq("month", month)
    .eq("year", year)
    .eq("tenants.property_id", propertyId)

  if (error) throw error
  return (data ?? []) as unknown as ReadingWithTenant[]
}

/** Meter proof photos for a tenant, newest first — signed URLs are generated on read since the bucket is private. */
export async function listMeterImagesForTenant(
  supabase: SupabaseClient<Database>,
  tenantId: string
): Promise<MeterImage[]> {
  if (MOCK_MODE) {
    return mockMeterImages
      .filter((i) => i.tenant_id === tenantId)
      .sort((a, b) => {
        const aKey = a.captured_at ?? a.uploaded_at
        const bKey = b.captured_at ?? b.uploaded_at
        return aKey < bKey ? 1 : -1
      })
      .map((i) => ({ ...i, url: null }))
  }

  const { data, error } = await supabase
    .from("meter_images")
    .select("*")
    .eq("tenant_id", tenantId)
    .order("captured_at", { ascending: false, nullsFirst: false })
    .order("uploaded_at", { ascending: false })
  if (error) throw error

  return Promise.all(
    (data ?? []).map(async (image) => {
      const { data: signed } = await supabase.storage
        .from("meter-images")
        .createSignedUrl(image.storage_path, 3600)
      return { ...image, url: signed?.signedUrl ?? null }
    })
  )
}
