"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { getOrCreateProperty, READ_ONLY_ERROR } from "@/lib/current-property"
import { logActivity } from "@/lib/activity-log"
import { getMonthName } from "@/lib/format"
import { computeElectricityBill, computeUnitsConsumed } from "@/lib/calculations/electricity"
import { MOCK_MODE } from "@/lib/mock/mode"
import {
  readings as mockReadings,
  tenants as mockTenants,
  meterImages as mockMeterImages,
  nextId,
  nowIso,
} from "@/lib/mock/store"
import { readingFormSchema } from "./schema"

export type ReadingFormState = { error?: string }

async function saveMeterImage(
  supabase: Awaited<ReturnType<typeof getOrCreateProperty>>["supabase"],
  params: {
    tenantId: string
    readingId: string
    imageType: "before" | "after"
    file: File
    capturedAt: string | null
  }
) {
  if (MOCK_MODE) {
    mockMeterImages.push({
      id: nextId(),
      tenant_id: params.tenantId,
      reading_id: params.readingId,
      image_type: params.imageType,
      storage_path: `mock://${params.file.name}`,
      captured_at: params.capturedAt,
      uploaded_at: nowIso(),
    })
    return
  }

  const path = `${params.tenantId}/${params.readingId}-${params.imageType}-${Date.now()}.jpg`
  const { error: uploadError } = await supabase.storage
    .from("meter-images")
    .upload(path, params.file, { contentType: "image/jpeg", upsert: true })

  if (uploadError) return

  await supabase.from("meter_images").insert({
    tenant_id: params.tenantId,
    reading_id: params.readingId,
    image_type: params.imageType,
    storage_path: path,
    captured_at: params.capturedAt,
  })
}

export async function recordReading(
  redirectTo: string,
  _prevState: ReadingFormState,
  formData: FormData
): Promise<ReadingFormState> {
  const parsed = readingFormSchema.safeParse({
    tenant_id: formData.get("tenant_id"),
    month: formData.get("month"),
    year: formData.get("year"),
    previous_reading: formData.get("previous_reading"),
    current_reading: formData.get("current_reading"),
    price_per_unit: formData.get("price_per_unit"),
    reading_date: formData.get("reading_date"),
    notes: formData.get("notes"),
  })

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the form for errors" }
  }

  const { tenant_id, month, year, previous_reading, current_reading, price_per_unit, reading_date, notes } =
    parsed.data

  const { supabase, user, isReadOnly } = await getOrCreateProperty()
  if (isReadOnly) return { error: READ_ONLY_ERROR }

  let tenantName: string
  let readingId: string

  if (MOCK_MODE) {
    const tenant = mockTenants.find((t) => t.id === tenant_id)
    if (!tenant) return { error: "Tenant not found." }
    tenantName = tenant.full_name

    const units = computeUnitsConsumed(previous_reading, current_reading)
    const bill = computeElectricityBill(units, price_per_unit)

    const existingIndex = mockReadings.findIndex(
      (r) => r.tenant_id === tenant_id && r.month === month && r.year === year
    )
    readingId = existingIndex !== -1 ? mockReadings[existingIndex].id : nextId()
    const record = {
      id: readingId,
      tenant_id,
      month,
      year,
      previous_reading,
      current_reading,
      units_consumed: units,
      price_per_unit,
      electricity_bill: bill,
      reading_date: reading_date || nowIso().slice(0, 10),
      notes: notes || null,
      created_at: existingIndex !== -1 ? mockReadings[existingIndex].created_at : nowIso(),
      updated_at: nowIso(),
    }
    if (existingIndex !== -1) {
      mockReadings[existingIndex] = record
    } else {
      mockReadings.push(record)
    }
  } else {
    const { data: tenant, error: tenantError } = await supabase
      .from("tenants")
      .select("full_name")
      .eq("id", tenant_id)
      .single()

    if (tenantError || !tenant) {
      return { error: "Tenant not found." }
    }
    tenantName = tenant.full_name

    const { data: reading, error } = await supabase
      .from("electricity_readings")
      .upsert(
        {
          tenant_id,
          month,
          year,
          previous_reading,
          current_reading,
          price_per_unit,
          reading_date: reading_date || new Date().toISOString().slice(0, 10),
          notes: notes || null,
        },
        { onConflict: "tenant_id,month,year" }
      )
      .select("id")
      .single()

    if (error || !reading) {
      return { error: "Could not save reading. Please try again." }
    }
    readingId = reading.id
  }

  const beforeImage = formData.get("before_image")
  const afterImage = formData.get("after_image")
  const photoDate = formData.get("photo_date")
  const capturedAt = typeof photoDate === "string" && photoDate ? photoDate : null

  if (beforeImage instanceof File && beforeImage.size > 0) {
    await saveMeterImage(supabase, { tenantId: tenant_id, readingId, imageType: "before", file: beforeImage, capturedAt })
  }
  if (afterImage instanceof File && afterImage.size > 0) {
    await saveMeterImage(supabase, { tenantId: tenant_id, readingId, imageType: "after", file: afterImage, capturedAt })
  }

  await logActivity(supabase, {
    actorId: user.id,
    action: "reading_added",
    entityType: "electricity_reading",
    entityId: tenant_id,
    description: `Electricity reading added for ${tenantName} — ${getMonthName(month)} ${year}`,
  })

  revalidatePath("/electricity")
  revalidatePath("/dashboard")
  revalidatePath(`/tenants/${tenant_id}`)
  redirect(redirectTo)
}

export async function deleteMeterImage(imageId: string, storagePath: string, tenantId: string) {
  const { supabase, isReadOnly } = await getOrCreateProperty()
  if (isReadOnly) throw new Error(READ_ONLY_ERROR)

  if (MOCK_MODE) {
    const index = mockMeterImages.findIndex((i) => i.id === imageId)
    if (index !== -1) mockMeterImages.splice(index, 1)
  } else {
    await supabase.storage.from("meter-images").remove([storagePath])
    await supabase.from("meter_images").delete().eq("id", imageId)
  }

  revalidatePath(`/tenants/${tenantId}`)
}
