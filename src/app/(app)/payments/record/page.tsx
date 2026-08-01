import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { PageHeader } from "@/components/shared/page-header"
import { ReadOnlyNotice } from "@/components/shared/read-only-notice"
import { PaymentForm } from "@/features/payments/components/payment-form"
import { recordPayment } from "@/features/payments/actions"
import { getPaymentForMonth } from "@/features/payments/queries"
import { getReadingForMonth } from "@/features/electricity/queries"
import { getTenantById } from "@/features/tenants/queries"
import { getOrCreateProperty } from "@/lib/current-property"

export const metadata: Metadata = { title: "Record Payment — RentEase" }

export default async function RecordPaymentPage({
  searchParams,
}: {
  searchParams: Promise<{
    tenant?: string
    month?: string
    year?: string
    from?: string
  }>
}) {
  const params = await searchParams
  const now = new Date()
  const month = Number(params.month) || now.getMonth() + 1
  const year = Number(params.year) || now.getFullYear()
  const tenantId = params.tenant

  if (!tenantId) notFound()

  const { supabase, isReadOnly } = await getOrCreateProperty()
  const tenant = await getTenantById(supabase, tenantId)
  if (!tenant) notFound()

  const [existingPayment, reading] = await Promise.all([
    getPaymentForMonth(supabase, tenantId, month, year),
    getReadingForMonth(supabase, tenantId, month, year),
  ])

  const redirectTo = params.from || `/payments?month=${month}&year=${year}`
  const boundAction = recordPayment.bind(null, redirectTo)

  return (
    <>
      <PageHeader title="Record Payment" description={tenant.full_name} />
      {isReadOnly ? (
        <ReadOnlyNotice message="You have view-only access and can't record payments." />
      ) : (
        <PaymentForm
          action={boundAction}
          tenantId={tenant.id}
          tenantName={tenant.full_name}
          month={month}
          year={year}
          defaultValues={
            existingPayment
              ? {
                  rent_amount: existingPayment.rent_amount,
                  electricity_bill: existingPayment.electricity_bill,
                  late_fee: existingPayment.late_fee,
                  discount: existingPayment.discount,
                  amount_paid: existingPayment.amount_paid,
                  payment_date: existingPayment.payment_date ?? "",
                  payment_method: existingPayment.payment_method ?? "cash",
                  transaction_id: existingPayment.transaction_id ?? "",
                  notes: existingPayment.notes ?? "",
                  cancelled: existingPayment.status === "cancelled",
                }
              : {
                  rent_amount: tenant.monthly_rent,
                  electricity_bill: reading?.electricity_bill ?? 0,
                }
          }
        />
      )}
    </>
  )
}
