import { z } from "zod"

export const settingsFormSchema = z.object({
  name: z.string().trim().min(1, "Property name is required").max(100),
  default_rent_due_day: z.coerce.number().int().min(1).max(28),
  default_electricity_price: z.coerce.number().min(0),
})

export type SettingsFormValues = z.infer<typeof settingsFormSchema>
