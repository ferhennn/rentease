import { isToday, isYesterday, differenceInCalendarDays } from "date-fns"
import { Activity } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { EmptyState } from "@/components/shared/empty-state"
import type { ActivityLog } from "@/lib/activity-log"

function relativeDay(dateString: string): string {
  const date = new Date(dateString)
  if (isToday(date)) return "Today"
  if (isYesterday(date)) return "Yesterday"
  const days = differenceInCalendarDays(new Date(), date)
  return `${days} days ago`
}

export function RecentActivity({ activity }: { activity: ActivityLog[] }) {
  if (activity.length === 0) {
    return (
      <EmptyState
        icon={Activity}
        title="No activity yet"
        description="Payments, readings, and other actions will show up here."
      />
    )
  }

  return (
    <Card>
      <CardContent className="divide-y py-0">
        {activity.map((item) => (
          <div key={item.id} className="flex items-start justify-between gap-4 py-3.5 first:pt-5 last:pb-5">
            <p className="text-sm">{item.description}</p>
            <span className="shrink-0 text-xs text-muted-foreground">
              {relativeDay(item.created_at)}
            </span>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
