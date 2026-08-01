import Link from "next/link"
import { CircleDollarSign, Zap, MessageCircle, BarChart3 } from "lucide-react"
import { Button } from "@/components/ui/button"

const ACTIONS = [
  { href: "/payments", label: "Record Payment", icon: CircleDollarSign, enabled: true },
  { href: "/electricity", label: "Add Meter Reading", icon: Zap, enabled: true },
  { href: "#", label: "Send Reminder", icon: MessageCircle, enabled: false },
  { href: "#", label: "View Reports", icon: BarChart3, enabled: false },
]

export function QuickActions() {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {ACTIONS.map((action) => {
        const Icon = action.icon
        return (
          <Button
            key={action.label}
            asChild={action.enabled}
            variant="outline"
            size="lg"
            disabled={!action.enabled}
            className="h-auto flex-col gap-2 py-4 text-sm"
            title={action.enabled ? undefined : "Coming in a future update"}
          >
            {action.enabled ? (
              <Link href={action.href}>
                <Icon className="size-6" />
                {action.label}
              </Link>
            ) : (
              <span>
                <Icon className="size-6" />
                {action.label}
              </span>
            )}
          </Button>
        )
      })}
    </div>
  )
}
