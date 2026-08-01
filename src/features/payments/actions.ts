"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { getOrCreateProperty, READ_ONLY_ERROR } from "@/lib/current-property"
import { logActivity } from "@/lib/activity-log"
import { computePaymentStatus, computeTotal } from "@/lib/calculations/payment"
import { getMonthName } from "@/lib/format"
import { MOCK_MODE } from "@/lib/mock/mode"
import {
  payments as mockPayments,
  tenants as mockTenants,
  nextId,
  nowIso,
} from "@/lib/mock/store"
import { paymentFormSchema } from "./schema"
import type { Payment } from "./queries"

export type PaymentFormState = { error?: string }

export async function logReminderOpened(tenantId: string, tenantName: string) {
  const { supabase, user, isReadOnly } = await getOrCreateProperty()
  if (isReadOnly) return

  await logActivity(supabase, {
    actorId: user.id,
    action: "reminder_sent",
    entityType: "tenant",
    entityId: tenantId,
    description: `Reminder sent to ${tenantName}`,
  })

  revalidatePath("/dashboard")
}

export async function recordPayment(
  redirectTo: string,
  _prevState: PaymentFormState,
  formData: FormData
): Promise<PaymentFormState> {
  const parsed = paymentFormSchema.safeParse({
    tenant_id: formData.get("tenant_id"),
    month: formData.get("month"),
    year: formData.get("year"),
    rent_amount: formData.get("rent_amount"),
    electricity_bill: formData.get("electricity_bill"),
    late_fee: formData.get("late_fee"),
    discount: formData.get("discount"),
    amount_paid: formData.get("amount_paid"),
    payment_date: formData.get("payment_date"),
    payment_method: formData.get("payment_method"),
    transaction_id: formData.get("transaction_id"),
    notes: formData.get("notes"),
    cancelled: formData.get("cancelled") === "true",
  })

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the form for errors" }
  }

  const {
    tenant_id,
    month,
    year,
    rent_amount,
    electricity_bill,
    late_fee,
    discount,
    amount_paid,
    payment_date,
    payment_method,
    transaction_id,
    notes,
    cancelled,
  } = parsed.data

  const total = computeTotal({
    rentAmount: rent_amount,
    electricityBill: electricity_bill,
    lateFee: late_fee,
    discount,
  })
  const status = cancelled ? "cancelled" : computePaymentStatus(total, amount_paid)

  const { supabase, user, isReadOnly } = await getOrCreateProperty()
  if (isReadOnly) return { error: READ_ONLY_ERROR }

  let tenantName: string

  if (MOCK_MODE) {
    const tenant = mockTenants.find((t) => t.id === tenant_id)
    if (!tenant) return { error: "Tenant not found." }
    tenantName = tenant.full_name

    const existingIndex = mockPayments.findIndex(
      (p) => p.tenant_id === tenant_id && p.month === month && p.year === year
    )
    const record: Payment = {
      id: existingIndex !== -1 ? mockPayments[existingIndex].id : nextId(),
      tenant_id,
      month,
      year,
      rent_amount,
      electricity_bill,
      late_fee,
      discount,
      total,
      amount_paid,
      remaining_amount: total - amount_paid,
      payment_date: payment_date || null,
      payment_method: payment_method || null,
      transaction_id: transaction_id || null,
      notes: notes || null,
      status,
      created_at: existingIndex !== -1 ? mockPayments[existingIndex].created_at : nowIso(),
      updated_at: nowIso(),
    }
    if (existingIndex !== -1) {
      mockPayments[existingIndex] = record
    } else {
      mockPayments.push(record)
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

    const { error } = await supabase.from("payments").upsert(
      {
        tenant_id,
        month,
        year,
        rent_amount,
        electricity_bill,
        late_fee,
        discount,
        amount_paid,
        payment_date: payment_date || null,
        payment_method: payment_method || null,
        transaction_id: transaction_id || null,
        notes: notes || null,
        status,
      },
      { onConflict: "tenant_id,month,year" }
    )

    if (error) {
      return { error: "Could not save payment. Please try again." }
    }
  }

  await logActivity(supabase, {
    actorId: user.id,
    action: "payment_recorded",
    entityType: "payment",
    entityId: tenant_id,
    description: `Payment ${status} for ${tenantName} — ${getMonthName(month)} ${year}`,
  })

  revalidatePath("/payments")
  revalidatePath("/dashboard")
  revalidatePath(`/tenants/${tenant_id}`)
  redirect(redirectTo)
}
