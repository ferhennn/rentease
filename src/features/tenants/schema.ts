import { z } from "zod"

export const tenantFormSchema = z.object({
  full_name: z.string().trim().min(1, "Name is required").max(100),
  phone: z
    .string()
    .trim()
    .min(10, "Enter a valid phone number")
    .max(15, "Enter a valid phone number"),
  whatsapp_number: z
    .string()
    .trim()
    .min(10, "Enter a valid WhatsApp number")
    .max(15, "Enter a valid WhatsApp number"),
  room_number: z.string().trim().min(1, "Room number is required").max(20),
  monthly_rent: z.coerce.number().min(0, "Rent cannot be negative"),
  security_deposit: z.coerce.number().min(0, "Deposit cannot be negative"),
  agreement_start: z.string().optional().or(z.literal("")),
  agreement_end: z.string().optional().or(z.literal("")),
  rent_due_day: z.coerce.number().int().min(1).max(28),
  emergency_contact: z.string().trim().max(15).optional().or(z.literal("")),
  notes: z.string().trim().max(2000).optional().or(z.literal("")),
  status: z.enum(["active", "inactive", "archived"]),
})

export type TenantFormValues = z.infer<typeof tenantFormSchema>

export const DEFAULT_TENANT_FORM_VALUES: TenantFormValues = {
  full_name: "",
  phone: "",
  whatsapp_number: "",
  room_number: "",
  monthly_rent: 0,
  security_deposit: 0,
  agreement_start: "",
  agreement_end: "",
  rent_due_day: 5,
  emergency_contact: "",
  notes: "",
  status: "active",
}
