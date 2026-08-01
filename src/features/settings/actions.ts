"use server"

import { revalidatePath } from "next/cache"
import { getOrCreateProperty, READ_ONLY_ERROR } from "@/lib/current-property"
import { MOCK_MODE } from "@/lib/mock/mode"
import { property as mockProperty, nowIso } from "@/lib/mock/store"
import { settingsFormSchema } from "./schema"

export type SettingsFormState = { error?: string; success?: boolean }

export async function updateSettings(
  _prevState: SettingsFormState,
  formData: FormData
): Promise<SettingsFormState> {
  const parsed = settingsFormSchema.safeParse({
    name: formData.get("name"),
    default_rent_due_day: formData.get("default_rent_due_day"),
    default_electricity_price: formData.get("default_electricity_price"),
  })

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the form for errors" }
  }

  const { supabase, property, isReadOnly } = await getOrCreateProperty()
  if (isReadOnly) return { error: READ_ONLY_ERROR }

  if (MOCK_MODE) {
    Object.assign(mockProperty, parsed.data, { updated_at: nowIso() })
  } else {
    const { error } = await supabase
      .from("properties")
      .update(parsed.data)
      .eq("id", property.id)

    if (error) {
      return { error: "Could not save settings. Please try again." }
    }
  }

  revalidatePath("/settings")
  revalidatePath("/dashboard")
  return { success: true }
}
