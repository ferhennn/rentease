import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { PageHeader } from "@/components/shared/page-header"
import { ReadOnlyNotice } from "@/components/shared/read-only-notice"
import { TenantForm } from "@/features/tenants/components/tenant-form"
import { updateTenant } from "@/features/tenants/actions"
import { getTenantById } from "@/features/tenants/queries"
import { getOrCreateProperty } from "@/lib/current-property"

export const metadata: Metadata = { title: "Edit Tenant — RentEase" }

export default async function EditTenantPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const { supabase, isReadOnly } = await getOrCreateProperty()
  const tenant = await getTenantById(supabase, id)

  if (!tenant) notFound()

  const boundUpdate = updateTenant.bind(null, tenant.id)

  return (
    <>
      <PageHeader title="Edit Tenant" description={tenant.full_name} />
      {isReadOnly ? (
        <ReadOnlyNotice message="You have view-only access and can't edit tenants." />
      ) : (
        <TenantForm
          action={boundUpdate}
          submitLabel="Save Changes"
          showStatusField
          defaultValues={{
            full_name: tenant.full_name,
            phone: tenant.phone,
            whatsapp_number: tenant.whatsapp_number,
            room_number: tenant.room_number,
            monthly_rent: tenant.monthly_rent,
            security_deposit: tenant.security_deposit,
            agreement_start: tenant.agreement_start ?? "",
            agreement_end: tenant.agreement_end ?? "",
            rent_due_day: tenant.rent_due_day,
            emergency_contact: tenant.emergency_contact ?? "",
            notes: tenant.notes ?? "",
            status: tenant.status,
          }}
        />
      )}
    </>
  )
}
