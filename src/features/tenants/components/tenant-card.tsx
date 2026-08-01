import Link from "next/link"
import { ChevronRight, Phone } from "lucide-react"
import { Card } from "@/components/ui/card"
import { StatusBadge } from "@/components/shared/status-badge"
import { formatCurrency } from "@/lib/format"
import type { Tenant } from "../queries"

export function TenantCard({ tenant }: { tenant: Tenant }) {
  return (
    <Link href={`/tenants/${tenant.id}`}>
      <Card className="flex flex-row items-center justify-between gap-3 p-4 transition-colors hover:bg-muted/50">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="truncate font-semibold">{tenant.full_name}</p>
            <StatusBadge status={tenant.status} />
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Room {tenant.room_number} · {formatCurrency(tenant.monthly_rent)}/mo
          </p>
          <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
            <Phone className="size-3.5" /> {tenant.phone}
          </p>
        </div>
        <ChevronRight className="size-5 shrink-0 text-muted-foreground" />
      </Card>
    </Link>
  )
}
