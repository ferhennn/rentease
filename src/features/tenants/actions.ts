"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { getOrCreateProperty, READ_ONLY_ERROR } from "@/lib/current-property"
import { logActivity } from "@/lib/activity-log"
import { MOCK_MODE } from "@/lib/mock/mode"
import { tenants as mockTenants, nextId, nowIso } from "@/lib/mock/store"
import { tenantFormSchema } from "./schema"

export type TenantFormState = { error?: string }

function parseForm(formData: FormData) {
  return tenantFormSchema.safeParse({
    full_name: formData.get("full_name"),
    phone: formData.get("phone"),
    whatsapp_number: formData.get("whatsapp_number"),
    room_number: formData.get("room_number"),
    monthly_rent: formData.get("monthly_rent"),
    security_deposit: formData.get("security_deposit"),
    agreement_start: formData.get("agreement_start"),
    agreement_end: formData.get("agreement_end"),
    rent_due_day: formData.get("rent_due_day"),
    emergency_contact: formData.get("emergency_contact"),
    notes: formData.get("notes"),
    status: formData.get("status"),
  })
}

export async function createTenant(
  _prevState: TenantFormState,
  formData: FormData
): Promise<TenantFormState> {
  const parsed = parseForm(formData)
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the form for errors" }
  }

  const { supabase, user, property, isReadOnly } = await getOrCreateProperty()
  if (isReadOnly) return { error: READ_ONLY_ERROR }

  const { agreement_start, agreement_end, emergency_contact, notes, ...rest } =
    parsed.data

  let tenantId: string

  if (MOCK_MODE) {
    tenantId = nextId()
    mockTenants.push({
      id: tenantId,
      property_id: property.id,
      ...rest,
      agreement_start: agreement_start || null,
      agreement_end: agreement_end || null,
      emergency_contact: emergency_contact || null,
      notes: notes || null,
      photo_url: null,
      created_at: nowIso(),
      updated_at: nowIso(),
    })
  } else {
    const { data: tenant, error } = await supabase
      .from("tenants")
      .insert({
        property_id: property.id,
        ...rest,
        agreement_start: agreement_start || null,
        agreement_end: agreement_end || null,
        emergency_contact: emergency_contact || null,
        notes: notes || null,
      })
      .select("id")
      .single()

    if (error || !tenant) {
      return { error: "Could not save tenant. Please try again." }
    }
    tenantId = tenant.id
  }

  await logActivity(supabase, {
    actorId: user.id,
    action: "tenant_added",
    entityType: "tenant",
    entityId: tenantId,
    description: `Added tenant ${parsed.data.full_name} (Room ${parsed.data.room_number})`,
  })

  revalidatePath("/tenants")
  revalidatePath("/dashboard")
  redirect(`/tenants/${tenantId}`)
}

export async function updateTenant(
  tenantId: string,
  _prevState: TenantFormState,
  formData: FormData
): Promise<TenantFormState> {
  const parsed = parseForm(formData)
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the form for errors" }
  }

  const { supabase, user, isReadOnly } = await getOrCreateProperty()
  if (isReadOnly) return { error: READ_ONLY_ERROR }

  const { agreement_start, agreement_end, emergency_contact, notes, ...rest } =
    parsed.data

  if (MOCK_MODE) {
    const index = mockTenants.findIndex((t) => t.id === tenantId)
    if (index === -1) return { error: "Tenant not found." }
    mockTenants[index] = {
      ...mockTenants[index],
      ...rest,
      agreement_start: agreement_start || null,
      agreement_end: agreement_end || null,
      emergency_contact: emergency_contact || null,
      notes: notes || null,
      updated_at: nowIso(),
    }
  } else {
    const { error } = await supabase
      .from("tenants")
      .update({
        ...rest,
        agreement_start: agreement_start || null,
        agreement_end: agreement_end || null,
        emergency_contact: emergency_contact || null,
        notes: notes || null,
      })
      .eq("id", tenantId)

    if (error) {
      return { error: "Could not save changes. Please try again." }
    }
  }

  await logActivity(supabase, {
    actorId: user.id,
    action: "tenant_edited",
    entityType: "tenant",
    entityId: tenantId,
    description: `Updated details for ${parsed.data.full_name}`,
  })

  revalidatePath("/tenants")
  revalidatePath(`/tenants/${tenantId}`)
  redirect(`/tenants/${tenantId}`)
}

export async function setTenantStatus(
  tenantId: string,
  status: "active" | "inactive" | "archived",
  tenantName: string
) {
  const { supabase, user, isReadOnly } = await getOrCreateProperty()
  if (isReadOnly) throw new Error(READ_ONLY_ERROR)

  if (MOCK_MODE) {
    const index = mockTenants.findIndex((t) => t.id === tenantId)
    if (index !== -1) {
      mockTenants[index] = { ...mockTenants[index], status, updated_at: nowIso() }
    }
  } else {
    const { error } = await supabase
      .from("tenants")
      .update({ status })
      .eq("id", tenantId)

    if (error) throw error
  }

  await logActivity(supabase, {
    actorId: user.id,
    action: status === "archived" ? "tenant_archived" : "tenant_restored",
    entityType: "tenant",
    entityId: tenantId,
    description:
      status === "archived"
        ? `Archived tenant ${tenantName}`
        : `Restored tenant ${tenantName}`,
  })

  revalidatePath("/tenants")
  revalidatePath(`/tenants/${tenantId}`)
  revalidatePath("/dashboard")
}
