import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { PageHeader } from "@/components/shared/page-header"
import { ReadOnlyNotice } from "@/components/shared/read-only-notice"
import { ReadingForm } from "@/features/electricity/components/reading-form"
import { recordReading } from "@/features/electricity/actions"
import { getLatestReading, getReadingForMonth } from "@/features/electricity/queries"
import { getTenantById } from "@/features/tenants/queries"
import { getOrCreateProperty } from "@/lib/current-property"

export const metadata: Metadata = { title: "Add Meter Reading — RentEase" }

export default async function RecordReadingPage({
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

  const { supabase, property, isReadOnly } = await getOrCreateProperty()
  const tenant = await getTenantById(supabase, tenantId)
  if (!tenant) notFound()

  const [existingReading, latestReading] = await Promise.all([
    getReadingForMonth(supabase, tenantId, month, year),
    getLatestReading(supabase, tenantId),
  ])

  const redirectTo = params.from || `/electricity?month=${month}&year=${year}`
  const boundAction = recordReading.bind(null, redirectTo)

  const previousReading = existingReading
    ? existingReading.previous_reading
    : latestReading?.current_reading ?? 0
  const previousReadingLocked = !existingReading && !!latestReading

  return (
    <>
      <PageHeader title={existingReading ? "Update Reading" : "Add Meter Reading"} description={tenant.full_name} />
      {isReadOnly ? (
        <ReadOnlyNotice message="You have view-only access and can't add meter readings." />
      ) : (
        <ReadingForm
          action={boundAction}
          tenantId={tenant.id}
          tenantName={tenant.full_name}
          month={month}
          year={year}
          previousReadingLocked={previousReadingLocked}
          defaultValues={
            existingReading
              ? {
                  previous_reading: existingReading.previous_reading,
                  current_reading: existingReading.current_reading,
                  price_per_unit: existingReading.price_per_unit,
                  reading_date: existingReading.reading_date,
                  notes: existingReading.notes ?? "",
                }
              : {
                  previous_reading: previousReading,
                  current_reading: previousReading,
                  price_per_unit: property.default_electricity_price,
                }
          }
        />
      )}
    </>
  )
}
