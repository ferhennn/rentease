import type { Metadata } from "next"
import { PageHeader } from "@/components/shared/page-header"
import { ReadOnlyNotice } from "@/components/shared/read-only-notice"
import { TenantForm } from "@/features/tenants/components/tenant-form"
import { createTenant } from "@/features/tenants/actions"
import { getOrCreateProperty } from "@/lib/current-property"

export const metadata: Metadata = { title: "Add Tenant — RentEase" }

export default async function NewTenantPage() {
  const { isReadOnly } = await getOrCreateProperty()

  return (
    <>
      <PageHeader title="Add Tenant" description="Enter the tenant's details" />
      {isReadOnly ? (
        <ReadOnlyNotice message="You have view-only access and can't add tenants." />
      ) : (
        <TenantForm action={createTenant} submitLabel="Save Tenant" />
      )}
    </>
  )
}
