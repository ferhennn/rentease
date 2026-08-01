import Link from "next/link"
import type { Metadata } from "next"
import { ChevronLeft, ChevronRight, Wallet, Pencil } from "lucide-react"
import { PageHeader } from "@/components/shared/page-header"
import { EmptyState } from "@/components/shared/empty-state"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { StatusBadge } from "@/components/shared/status-badge"
import { getOrCreateProperty } from "@/lib/current-property"
import { listTenants } from "@/features/tenants/queries"
import { listPaymentsForPropertyMonth } from "@/features/payments/queries"
import { listReadingsForPropertyMonth } from "@/features/electricity/queries"
import { SendReminderButton } from "@/features/payments/components/send-reminder-button"
import { formatCurrency, formatMonthYear } from "@/lib/format"
import { computeTotal } from "@/lib/calculations/payment"

export const metadata: Metadata = { title: "Payments — RentEase" }

function shiftMonth(month: number, year: number, delta: number) {
  const total = month - 1 + delta
  const newYear = year + Math.floor(total / 12)
  const newMonth = ((total % 12) + 12) % 12
  return { month: newMonth + 1, year: newYear }
}

export default async function PaymentsPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string; year?: string }>
}) {
  const now = new Date()
  const params = await searchParams
  const month = Number(params.month) || now.getMonth() + 1
  const year = Number(params.year) || now.getFullYear()

  const { supabase, property, isReadOnly } = await getOrCreateProperty()
  const [tenants, payments, readings] = await Promise.all([
    listTenants(supabase, property.id, { status: "all" }),
    listPaymentsForPropertyMonth(supabase, property.id, month, year),
    listReadingsForPropertyMonth(supabase, property.id, month, year),
  ])

  const paymentByTenant = new Map(payments.map((p) => [p.tenant_id, p]))
  const readingByTenant = new Map(readings.map((r) => [r.tenant_id, r]))
  const prev = shiftMonth(month, year, -1)
  const next = shiftMonth(month, year, 1)

  return (
    <>
      <PageHeader title="Payments" description="Rent collection by month" />

      <div className="mb-5 flex items-center justify-between rounded-2xl border bg-card px-2 py-2">
        <Button asChild variant="ghost" size="icon" className="size-11">
          <Link href={`/payments?month=${prev.month}&year=${prev.year}`} aria-label="Previous month">
            <ChevronLeft className="size-5" />
          </Link>
        </Button>
        <p className="text-base font-semibold">{formatMonthYear(month, year)}</p>
        <Button asChild variant="ghost" size="icon" className="size-11">
          <Link href={`/payments?month=${next.month}&year=${next.year}`} aria-label="Next month">
            <ChevronRight className="size-5" />
          </Link>
        </Button>
      </div>

      {tenants.length === 0 ? (
        <EmptyState
          icon={Wallet}
          title="No tenants yet"
          description="Add a tenant first to start recording payments."
        />
      ) : (
        <div className="grid gap-3">
          {tenants.map((tenant) => {
            const payment = paymentByTenant.get(tenant.id)
            const reading = readingByTenant.get(tenant.id)
            const electricityBill = payment ? payment.electricity_bill : reading?.electricity_bill ?? 0
            const total = payment
              ? payment.total
              : computeTotal({
                  rentAmount: tenant.monthly_rent,
                  electricityBill,
                  lateFee: 0,
                  discount: 0,
                })
            const remaining = payment ? payment.remaining_amount : total

            return (
              <Card key={tenant.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate font-semibold">{tenant.full_name}</p>
                    <StatusBadge status={payment?.status ?? "pending"} />
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Room {tenant.room_number} · {formatCurrency(total)}
                    {payment && payment.remaining_amount > 0
                      ? ` · ${formatCurrency(payment.remaining_amount)} due`
                      : ""}
                  </p>
                </div>
                {!isReadOnly && (
                  <div className="flex shrink-0 gap-2">
                    <SendReminderButton
                      tenantId={tenant.id}
                      tenantName={tenant.full_name}
                      whatsappNumber={tenant.whatsapp_number}
                      month={month}
                      year={year}
                      dueDay={tenant.rent_due_day}
                      rentAmount={payment ? payment.rent_amount : tenant.monthly_rent}
                      electricityBill={electricityBill}
                      total={total}
                      amountPaid={payment?.amount_paid ?? 0}
                      remaining={remaining}
                      status={payment?.status}
                      variant="outline"
                      className="h-11"
                    />
                    <Button asChild size="lg" className="h-11">
                      <Link href={`/payments/record?tenant=${tenant.id}&month=${month}&year=${year}`}>
                        <Pencil className="size-4" />
                        {payment ? "Update" : "Record"}
                      </Link>
                    </Button>
                  </div>
                )}
              </Card>
            )
          })}
        </div>
      )}
    </>
  )
}
