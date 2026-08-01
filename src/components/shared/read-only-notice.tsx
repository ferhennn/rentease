import { Eye } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"

export function ReadOnlyNotice({
  message = "You have view-only access and can't make changes here.",
}: {
  message?: string
}) {
  return (
    <Card className="border-dashed">
      <CardContent className="flex items-center gap-3 py-5">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted">
          <Eye className="size-5 text-muted-foreground" />
        </div>
        <p className="text-sm text-muted-foreground">{message}</p>
      </CardContent>
    </Card>
  )
}
