"use client"

import Link from "next/link"
import { Archive, ArchiveRestore, Pencil } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { setTenantStatus } from "../actions"

export function TenantHeaderActions({
  tenantId,
  tenantName,
  status,
}: {
  tenantId: string
  tenantName: string
  status: "active" | "inactive" | "archived"
}) {
  return (
    <div className="flex gap-2">
      <Button asChild variant="outline" size="lg" className="h-12">
        <Link href={`/tenants/${tenantId}/edit`}>
          <Pencil className="size-5" />
          <span className="hidden sm:inline">Edit</span>
        </Link>
      </Button>

      {status === "archived" ? (
        <ConfirmDialog
          trigger={
            <Button variant="outline" size="lg" className="h-12">
              <ArchiveRestore className="size-5" />
              <span className="hidden sm:inline">Restore</span>
            </Button>
          }
          title="Restore tenant?"
          description={`${tenantName} will show up as active again.`}
          confirmLabel="Restore"
          onConfirm={() => setTenantStatus(tenantId, "active", tenantName)}
        />
      ) : (
        <ConfirmDialog
          trigger={
            <Button variant="outline" size="lg" className="h-12">
              <Archive className="size-5" />
              <span className="hidden sm:inline">Archive</span>
            </Button>
          }
          title="Archive tenant?"
          description={`${tenantName} will be hidden from your active tenant list. You can restore them anytime.`}
          confirmLabel="Archive"
          destructive
          onConfirm={() => setTenantStatus(tenantId, "archived", tenantName)}
        />
      )}
    </div>
  )
}
