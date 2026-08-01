import Link from "next/link"
import type { Metadata } from "next"
import { ChevronLeft, ChevronRight, Zap, Pencil, Plus } from "lucide-react"
import { PageHeader } from "@/components/shared/page-header"
import { EmptyState } from "@/components/shared/empty-state"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { getOrCreateProperty } from "@/lib/current-property"
import { listTenants } from "@/features/tenants/queries"
import { listReadingsForPropertyMonth } from "@/features/electricity/queries"
import { formatCurrency, formatMonthYear } from "@/lib/format"

export const metadata: Metadata = { title: "Electricity — RentEase" }

function shiftMonth(month: number, year: number, delta: number) {
  const total = month - 1 + delta
  const newYear = year + Math.floor(total / 12)
  const newMonth = ((total % 12) + 12) % 12
  return { month: newMonth + 1, year: newYear }
}

export default async function ElectricityPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string; year?: string }>
}) {
  const now = new Date()
  const params = await searchParams
  const month = Number(params.month) || now.getMonth() + 1
  const year = Number(params.year) || now.getFullYear()

  const { supabase, property, isReadOnly } = await getOrCreateProperty()
  const [tenants, readings] = await Promise.all([
    listTenants(supabase, property.id, { status: "all" }),
    listReadingsForPropertyMonth(supabase, property.id, month, year),
  ])

  const readingByTenant = new Map(readings.map((r) => [r.tenant_id, r]))
  const prev = shiftMonth(month, year, -1)
  const next = shiftMonth(month, year, 1)

  return (
    <>
      <PageHeader title="Electricity" description="Meter readings by month" />

      <div className="mb-5 flex items-center justify-between rounded-2xl border bg-card px-2 py-2">
        <Button asChild variant="ghost" size="icon" className="size-11">
          <Link href={`/electricity?month=${prev.month}&year=${prev.year}`} aria-label="Previous month">
            <ChevronLeft className="size-5" />
          </Link>
        </Button>
        <p className="text-base font-semibold">{formatMonthYear(month, year)}</p>
        <Button asChild variant="ghost" size="icon" className="size-11">
          <Link href={`/electricity?month=${next.month}&year=${next.year}`} aria-label="Next month">
            <ChevronRight className="size-5" />
          </Link>
        </Button>
      </div>

      {tenants.length === 0 ? (
        <EmptyState
          icon={Zap}
          title="No tenants yet"
          description="Add a tenant first to start recording electricity readings."
        />
      ) : (
        <div className="grid gap-3">
          {tenants.map((tenant) => {
            const reading = readingByTenant.get(tenant.id)
            return (
              <Card key={tenant.id} className="flex flex-row items-center justify-between gap-3 p-4">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{tenant.full_name}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Room {tenant.room_number}
                    {reading
                      ? ` · ${reading.units_consumed} units · ${formatCurrency(reading.electricity_bill)}`
                      : " · Not recorded yet"}
                  </p>
                </div>
                {!isReadOnly && (
                  <Button asChild size="lg" className="h-11 shrink-0">
                    <Link href={`/electricity/record?tenant=${tenant.id}&month=${month}&year=${year}`}>
                      {reading ? <Pencil className="size-4" /> : <Plus className="size-4" />}
                      {reading ? "Update" : "Add Reading"}
                    </Link>
                  </Button>
                )}
              </Card>
            )
          })}
        </div>
      )}
    </>
  )
}
