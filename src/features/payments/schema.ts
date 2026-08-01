import { z } from "zod"

export const paymentFormSchema = z.object({
  tenant_id: z.string().uuid(),
  month: z.coerce.number().int().min(1).max(12),
  year: z.coerce.number().int().min(2000).max(2100),
  rent_amount: z.coerce.number().min(0),
  electricity_bill: z.coerce.number().min(0),
  late_fee: z.coerce.number().min(0),
  discount: z.coerce.number().min(0),
  amount_paid: z.coerce.number().min(0),
  payment_date: z.string().optional().or(z.literal("")),
  payment_method: z.enum(["cash", "upi", "bank_transfer"]).optional().or(z.literal("")),
  transaction_id: z.string().trim().max(100).optional().or(z.literal("")),
  notes: z.string().trim().max(2000).optional().or(z.literal("")),
  cancelled: z.boolean(),
})

export type PaymentFormValues = z.infer<typeof paymentFormSchema>
