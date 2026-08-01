import Link from "next/link"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Phone, MessageCircle, Calendar, FileText } from "lucide-react"
import { PageHeader } from "@/components/shared/page-header"
import { StatusBadge } from "@/components/shared/status-badge"
import { EmptyState } from "@/components/shared/empty-state"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import { TenantHeaderActions } from "@/features/tenants/components/tenant-header-actions"
import { getTenantById } from "@/features/tenants/queries"
import { getPaymentForMonth, listPaymentsForTenant } from "@/features/payments/queries"
import { PaymentHistoryList } from "@/features/payments/components/payment-history-list"
import {
  getReadingForMonth,
  listReadingsForTenant,
  listMeterImagesForTenant,
  type MeterImage,
} from "@/features/electricity/queries"
import { ReadingHistoryList } from "@/features/electricity/components/reading-history-list"
import { MeterGallery } from "@/features/electricity/components/meter-gallery"
import { getOrCreateProperty } from "@/lib/current-property"
import { formatCurrency, formatDate, formatMonthYear } from "@/lib/format"
import { computeTotal } from "@/lib/calculations/payment"
import { SendReminderButton } from "@/features/payments/components/send-reminder-button"

export const metadata: Metadata = { title: "Tenant — RentEase" }

export default async function TenantDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const { supabase, isReadOnly } = await getOrCreateProperty()
  const tenant = await getTenantById(supabase, id)
  if (!tenant) notFound()

  const now = new Date()
  const month = now.getMonth() + 1
  const year = now.getFullYear()

  const [currentPayment, currentReading, payments, readings, meterImages] = await Promise.all([
    getPaymentForMonth(supabase, tenant.id, month, year),
    getReadingForMonth(supabase, tenant.id, month, year),
    listPaymentsForTenant(supabase, tenant.id),
    listReadingsForTenant(supabase, tenant.id),
    listMeterImagesForTenant(supabase, tenant.id),
  ])

  const imagesByReading = meterImages.reduce<Record<string, MeterImage[]>>((acc, image) => {
    if (!image.reading_id) return acc
    ;(acc[image.reading_id] ??= []).push(image)
    return acc
  }, {})

  return (
    <>
      <PageHeader
        title={tenant.full_name}
        description={`Room ${tenant.room_number}`}
        action={
          !isReadOnly ? (
            <TenantHeaderActions
              tenantId={tenant.id}
              tenantName={tenant.full_name}
              status={tenant.status}
            />
          ) : undefined
        }
      />

      <Tabs defaultValue="profile" className="gap-5">
        <TabsList className="w-full justify-start overflow-x-auto md:w-auto">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="summary">This Month</TabsTrigger>
          <TabsTrigger value="payments">Payments</TabsTrigger>
          <TabsTrigger value="electricity">Electricity</TabsTrigger>
          <TabsTrigger value="photos">Photos</TabsTrigger>
          <TabsTrigger value="documents">Documents</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="grid gap-4">
          <Card>
            <CardContent className="grid gap-4 py-5">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Status</span>
                <StatusBadge status={tenant.status} />
              </div>
              <InfoRow label="Phone" value={tenant.phone} icon={Phone} />
              <InfoRow label="WhatsApp" value={tenant.whatsapp_number} icon={MessageCircle} />
              <InfoRow label="Monthly Rent" value={formatCurrency(tenant.monthly_rent)} />
              <InfoRow label="Security Deposit" value={formatCurrency(tenant.security_deposit)} />
              <InfoRow label="Rent Due Day" value={`${tenant.rent_due_day} of every month`} icon={Calendar} />
              {tenant.agreement_start && (
                <InfoRow
                  label="Agreement"
                  value={`${formatDate(tenant.agreement_start)} → ${
                    tenant.agreement_end ? formatDate(tenant.agreement_end) : "Ongoing"
                  }`}
                />
              )}
              {tenant.emergency_contact && (
                <InfoRow label="Emergency Contact" value={tenant.emergency_contact} />
              )}
            </CardContent>
          </Card>

          {tenant.notes && (
            <Card>
              <CardContent className="py-5">
                <p className="mb-2 text-sm font-semibold text-muted-foreground">Notes</p>
                <p className="whitespace-pre-wrap text-sm">{tenant.notes}</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="summary" className="grid gap-4">
          <Card>
            <CardContent className="grid gap-3 py-5">
              <p className="text-sm text-muted-foreground">{formatMonthYear(month, year)}</p>
              {currentPayment ? (
                <>
                  <SummaryRow label="Rent" value={formatCurrency(currentPayment.rent_amount)} />
                  <SummaryRow label="Electricity" value={formatCurrency(currentPayment.electricity_bill)} />
                  <SummaryRow label="Total" value={formatCurrency(currentPayment.total)} bold />
                  <SummaryRow label="Paid" value={formatCurrency(currentPayment.amount_paid)} />
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-sm text-muted-foreground">Status</span>
                    <StatusBadge status={currentPayment.status} />
                  </div>
                </>
              ) : (
                <p className="text-sm text-muted-foreground">No payment recorded for this month yet.</p>
              )}
              {!isReadOnly && (
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  <Button asChild size="lg" className="h-12 text-base">
                    <Link href={`/payments/record?tenant=${tenant.id}&month=${month}&year=${year}&from=/tenants/${tenant.id}`}>
                      {currentPayment ? "Update Payment" : "Record Payment"}
                    </Link>
                  </Button>
                  <SendReminderButton
                    tenantId={tenant.id}
                    tenantName={tenant.full_name}
                    whatsappNumber={tenant.whatsapp_number}
                    month={month}
                    year={year}
                    dueDay={tenant.rent_due_day}
                    rentAmount={currentPayment ? currentPayment.rent_amount : tenant.monthly_rent}
                    electricityBill={
                      currentPayment ? currentPayment.electricity_bill : currentReading?.electricity_bill ?? 0
                    }
                    total={
                      currentPayment
                        ? currentPayment.total
                        : computeTotal({
                            rentAmount: tenant.monthly_rent,
                            electricityBill: currentReading?.electricity_bill ?? 0,
                            lateFee: 0,
                            discount: 0,
                          })
                    }
                    amountPaid={currentPayment?.amount_paid ?? 0}
                    remaining={
                      currentPayment
                        ? currentPayment.remaining_amount
                        : computeTotal({
                            rentAmount: tenant.monthly_rent,
                            electricityBill: currentReading?.electricity_bill ?? 0,
                            lateFee: 0,
                            discount: 0,
                          })
                    }
                    status={currentPayment?.status}
                  />
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardContent className="grid gap-3 py-5">
              <p className="text-sm font-semibold">Electricity This Month</p>
              {currentReading ? (
                <>
                  <SummaryRow label="Units Consumed" value={String(currentReading.units_consumed)} />
                  <SummaryRow label="Bill" value={formatCurrency(currentReading.electricity_bill)} bold />
                </>
              ) : (
                <p className="text-sm text-muted-foreground">No reading recorded for this month yet.</p>
              )}
              {!isReadOnly && (
                <Button asChild variant="outline" size="lg" className="mt-2 h-12 text-base">
                  <Link href={`/electricity/record?tenant=${tenant.id}&month=${month}&year=${year}&from=/tenants/${tenant.id}`}>
                    {currentReading ? "Update Reading" : "Add Meter Reading"}
                  </Link>
                </Button>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="payments">
          <PaymentHistoryList payments={payments} />
        </TabsContent>

        <TabsContent value="electricity">
          <ReadingHistoryList
            readings={readings}
            imagesByReading={imagesByReading}
            tenantId={tenant.id}
            isReadOnly={isReadOnly}
          />
        </TabsContent>

        <TabsContent value="photos">
          <MeterGallery
            images={meterImages}
            readings={readings}
            tenantId={tenant.id}
            isReadOnly={isReadOnly}
          />
        </TabsContent>

        <TabsContent value="documents">
          <EmptyState
            icon={FileText}
            title="Coming soon"
            description="Document uploads (agreements, ID proof) will be available in a future update."
          />
        </TabsContent>
      </Tabs>
    </>
  )
}

function InfoRow({
  label,
  value,
  icon: Icon,
}: {
  label: string
  value: string
  icon?: React.ComponentType<{ className?: string }>
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="flex items-center gap-2 text-sm text-muted-foreground">
        {Icon ? <Icon className="size-4" /> : null}
        {label}
      </span>
      <span className="text-right text-sm font-medium">{value}</span>
    </div>
  )
}

function SummaryRow({
  label,
  value,
  bold,
}: {
  label: string
  value: string
  bold?: boolean
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className={bold ? "text-lg font-semibold" : "text-sm font-medium"}>
        {value}
      </span>
    </div>
  )
}
