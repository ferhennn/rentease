import { cn } from "@/lib/utils"

export type StatusTone = "paid" | "partial" | "pending" | "archived"

const TONE_CLASSES: Record<StatusTone, string> = {
  paid: "bg-status-paid text-status-paid-foreground",
  partial: "bg-status-partial text-status-partial-foreground",
  pending: "bg-status-pending text-status-pending-foreground",
  archived: "bg-status-archived text-status-archived-foreground",
}

/** Maps every status enum used in the app (tenant + payment) to a shared color tone. */
export function toneForStatus(
  status: "active" | "inactive" | "archived" | "paid" | "partial" | "pending" | "cancelled"
): StatusTone {
  switch (status) {
    case "active":
    case "paid":
      return "paid"
    case "inactive":
    case "partial":
      return "partial"
    case "pending":
      return "pending"
    case "archived":
    case "cancelled":
      return "archived"
  }
}

export function StatusBadge({
  status,
  label,
  className,
}: {
  status: Parameters<typeof toneForStatus>[0]
  label?: string
  className?: string
}) {
  const tone = toneForStatus(status)
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold capitalize",
        TONE_CLASSES[tone],
        className
      )}
    >
      {label ?? status}
    </span>
  )
}
