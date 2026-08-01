import { Camera } from "lucide-react"
import { EmptyState } from "@/components/shared/empty-state"
import { formatMonthYear } from "@/lib/format"
import { MeterImageViewer } from "./meter-image-viewer"
import type { ElectricityReading, MeterImage } from "../queries"

/** Groups a tenant's meter photos by month for a dedicated, easy-to-browse gallery. */
export function MeterGallery({
  images,
  readings,
  tenantId,
  isReadOnly = false,
}: {
  images: MeterImage[]
  readings: ElectricityReading[]
  tenantId: string
  isReadOnly?: boolean
}) {
  if (images.length === 0) {
    return (
      <EmptyState
        icon={Camera}
        title="No meter photos yet"
        description="Photos added when recording a meter reading will appear here, grouped by month."
      />
    )
  }

  const readingById = new Map(readings.map((r) => [r.id, r]))

  const groups = new Map<string, { month: number; year: number; images: MeterImage[] }>()
  for (const image of images) {
    let month: number
    let year: number
    if (image.captured_at) {
      const [y, m] = image.captured_at.split("-")
      year = Number(y)
      month = Number(m)
    } else {
      const reading = image.reading_id ? readingById.get(image.reading_id) : undefined
      year = reading?.year ?? 0
      month = reading?.month ?? 0
    }
    const key = `${year}-${String(month).padStart(2, "0")}`
    if (!groups.has(key)) groups.set(key, { month, year, images: [] })
    groups.get(key)!.images.push(image)
  }

  const sortedKeys = Array.from(groups.keys()).sort((a, b) => (a < b ? 1 : -1))

  return (
    <div className="grid gap-6">
      {sortedKeys.map((key) => {
        const group = groups.get(key)!
        return (
          <div key={key}>
            <p className="mb-2 text-sm font-semibold text-muted-foreground">
              {group.month ? formatMonthYear(group.month, group.year) : "Unknown month"}
            </p>
            <MeterImageViewer images={group.images} tenantId={tenantId} size="lg" isReadOnly={isReadOnly} />
          </div>
        )
      })}
    </div>
  )
}
