import { z } from "zod"

export const readingFormSchema = z
  .object({
    tenant_id: z.string().uuid(),
    month: z.coerce.number().int().min(1).max(12),
    year: z.coerce.number().int().min(2000).max(2100),
    previous_reading: z.coerce.number().min(0),
    current_reading: z.coerce.number().min(0),
    price_per_unit: z.coerce.number().min(0),
    reading_date: z.string().optional().or(z.literal("")),
    notes: z.string().trim().max(2000).optional().or(z.literal("")),
  })
  .refine((data) => data.current_reading >= data.previous_reading, {
    message: "Current reading cannot be less than previous reading",
    path: ["current_reading"],
  })

export type ReadingFormValues = z.infer<typeof readingFormSchema>
