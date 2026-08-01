import Link from "next/link"
import type { Metadata } from "next"
import { Plus, Users } from "lucide-react"
import { PageHeader } from "@/components/shared/page-header"
import { EmptyState } from "@/components/shared/empty-state"
import { Button } from "@/components/ui/button"
import { getOrCreateProperty } from "@/lib/current-property"
import { listTenants, type TenantStatusFilter } from "@/features/tenants/queries"
import { TenantFilters } from "@/features/tenants/components/tenant-filters"
import { TenantCard } from "@/features/tenants/components/tenant-card"
import { TenantTable } from "@/features/tenants/components/tenant-table"

export const metadata: Metadata = { title: "Tenants — RentEase" }

export default async function TenantsPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; status?: string }>
}) {
  const { search = "", status = "all" } = await searchParams
  const { supabase, property, isReadOnly } = await getOrCreateProperty()
  const tenants = await listTenants(supabase, property.id, {
    search,
    status: status as TenantStatusFilter,
  })

  return (
    <>
      <PageHeader
        title="Tenants"
        description={`${tenants.length} tenant${tenants.length === 1 ? "" : "s"}`}
        action={
          !isReadOnly ? (
            <Button asChild size="lg" className="h-12 text-base">
              <Link href="/tenants/new">
                <Plus className="size-5" /> Add Tenant
              </Link>
            </Button>
          ) : undefined
        }
      />

      <TenantFilters defaultSearch={search} defaultStatus={status} />

      {tenants.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No tenants found"
          description={
            isReadOnly
              ? "No tenants have been added yet."
              : "Add your first tenant to start tracking rent and electricity."
          }
          action={
            !isReadOnly ? (
              <Button asChild size="lg" className="h-12 text-base">
                <Link href="/tenants/new">
                  <Plus className="size-5" /> Add Tenant
                </Link>
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          <div className="grid gap-3 md:hidden">
            {tenants.map((tenant) => (
              <TenantCard key={tenant.id} tenant={tenant} />
            ))}
          </div>
          <div className="hidden md:block">
            <TenantTable tenants={tenants} />
          </div>
        </>
      )}
    </>
  )
}
