import { Wallet, Zap, Clock, CheckCircle2, AlertTriangle } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { formatCurrency } from "@/lib/format"

function SummaryCard({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: LucideIcon
  label: string
  value: string
  tone: "primary" | "secondary" | "pending" | "paid" | "warning"
}) {
  const toneClasses: Record<typeof tone, string> = {
    primary: "bg-primary/10 text-primary",
    secondary: "bg-secondary/10 text-secondary",
    pending: "bg-status-pending text-status-pending-foreground",
    paid: "bg-status-paid text-status-paid-foreground",
    warning: "bg-status-partial text-status-partial-foreground",
  }

  return (
    <Card>
      <CardContent className="flex items-center gap-4 py-5">
        <div className={cn("flex size-12 shrink-0 items-center justify-center rounded-2xl", toneClasses[tone])}>
          <Icon className="size-6" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm text-muted-foreground">{label}</p>
          <p className="truncate text-xl font-semibold">{value}</p>
        </div>
      </CardContent>
    </Card>
  )
}

export function SummaryCards({
  totalMonthlyRent,
  totalElectricity,
  pendingAmount,
  collectedThisMonth,
  overdueCount,
}: {
  totalMonthlyRent: number
  totalElectricity: number
  pendingAmount: number
  collectedThisMonth: number
  overdueCount: number
}) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      <SummaryCard icon={Wallet} label="Total Monthly Rent" value={formatCurrency(totalMonthlyRent)} tone="primary" />
      <SummaryCard icon={Zap} label="Total Electricity" value={formatCurrency(totalElectricity)} tone="secondary" />
      <SummaryCard icon={Clock} label="Pending Amount" value={formatCurrency(pendingAmount)} tone="pending" />
      <SummaryCard icon={CheckCircle2} label="Collected This Month" value={formatCurrency(collectedThisMonth)} tone="paid" />
      <SummaryCard icon={AlertTriangle} label="Overdue Payments" value={String(overdueCount)} tone="warning" />
    </div>
  )
}
