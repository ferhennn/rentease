import Link from "next/link"
import { CalendarClock } from "lucide-react"
import { Card } from "@/components/ui/card"
import { StatusBadge } from "@/components/shared/status-badge"
import { EmptyState } from "@/components/shared/empty-state"
import { formatCurrency, getMonthName } from "@/lib/format"
import type { DueTenant } from "../queries"

export function UpcomingDue({ items }: { items: DueTenant[] }) {
  if (items.length === 0) {
    return (
      <EmptyState
        icon={CalendarClock}
        title="All caught up"
        description="No pending dues for your active tenants right now."
      />
    )
  }

  const now = new Date()

  return (
    <div className="grid gap-3">
      {items.map(({ tenant, payment, rentAmount, electricityBill, amountDue, isOverdue }) => (
        <Link key={tenant.id} href={`/tenants/${tenant.id}`}>
          <Card className="flex flex-row items-center justify-between gap-3 p-4 transition-colors hover:bg-muted/50">
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">{tenant.full_name}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Room {tenant.room_number} · Due {tenant.rent_due_day} {getMonthName(now.getMonth() + 1)}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Rent {formatCurrency(rentAmount)} · Electricity {formatCurrency(electricityBill)}
              </p>
            </div>
            <div className="shrink-0 text-right">
              <p className="font-semibold">{formatCurrency(amountDue)}</p>
              <StatusBadge
                status={isOverdue ? "pending" : payment?.status ?? "pending"}
                label={isOverdue ? "Overdue" : undefined}
                className="mt-1"
              />
            </div>
          </Card>
        </Link>
      ))}
    </div>
  )
}
