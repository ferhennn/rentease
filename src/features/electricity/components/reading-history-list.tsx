import Link from "next/link"
import { Pencil, Zap } from "lucide-react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { EmptyState } from "@/components/shared/empty-state"
import { formatCurrency, formatDate, formatMonthYear } from "@/lib/format"
import { MeterImageViewer } from "./meter-image-viewer"
import type { ElectricityReading, MeterImage } from "../queries"

export function ReadingHistoryList({
  readings,
  imagesByReading = {},
  tenantId,
  isReadOnly = false,
}: {
  readings: ElectricityReading[]
  imagesByReading?: Record<string, MeterImage[]>
  tenantId: string
  isReadOnly?: boolean
}) {
  if (readings.length === 0) {
    return (
      <EmptyState
        icon={Zap}
        title="No readings yet"
        description="Recorded electricity readings for this tenant will appear here."
      />
    )
  }

  return (
    <div className="grid gap-4">
      <div className="grid gap-3 md:hidden">
        {readings.map((r) => (
          <Card key={r.id} className="relative overflow-hidden p-4 pl-5">
            <div className="absolute inset-y-0 left-0 w-1 bg-primary/70" />
            <div className="flex items-center justify-between">
              <p className="font-semibold">{formatMonthYear(r.month, r.year)}</p>
              <span className="text-xs text-muted-foreground">
                {formatDate(r.reading_date)}
              </span>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-y-1 text-sm text-muted-foreground">
              <span>Units</span>
              <span className="text-right text-foreground">{r.units_consumed}</span>
              <span>Bill</span>
              <span className="text-right text-foreground">
                {formatCurrency(r.electricity_bill)}
              </span>
            </div>
            <MeterImageViewer
              images={imagesByReading[r.id] ?? []}
              tenantId={tenantId}
              isReadOnly={isReadOnly}
            />
            {!isReadOnly && (
              <Button asChild variant="outline" size="sm" className="mt-3 h-9 w-full">
                <Link href={`/electricity/record?tenant=${r.tenant_id}&month=${r.month}&year=${r.year}`}>
                  <Pencil className="size-4" /> Edit
                </Link>
              </Button>
            )}
          </Card>
        ))}
      </div>

      <div className="hidden overflow-hidden rounded-2xl border md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Month</TableHead>
              <TableHead className="text-right">Previous</TableHead>
              <TableHead className="text-right">Current</TableHead>
              <TableHead className="text-right">Units</TableHead>
              <TableHead className="text-right">Bill</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Photos</TableHead>
              {!isReadOnly && <TableHead />}
            </TableRow>
          </TableHeader>
          <TableBody>
            {readings.map((r) => (
              <TableRow key={r.id}>
                <TableCell className="font-medium">
                  {formatMonthYear(r.month, r.year)}
                </TableCell>
                <TableCell className="text-right">{r.previous_reading}</TableCell>
                <TableCell className="text-right">{r.current_reading}</TableCell>
                <TableCell className="text-right">{r.units_consumed}</TableCell>
                <TableCell className="text-right">{formatCurrency(r.electricity_bill)}</TableCell>
                <TableCell className="text-muted-foreground">
                  {formatDate(r.reading_date)}
                </TableCell>
                <TableCell>
                  <MeterImageViewer
                    images={imagesByReading[r.id] ?? []}
                    tenantId={tenantId}
                    isReadOnly={isReadOnly}
                  />
                </TableCell>
                {!isReadOnly && (
                  <TableCell>
                    <Button asChild variant="ghost" size="icon" className="size-9">
                      <Link href={`/electricity/record?tenant=${r.tenant_id}&month=${r.month}&year=${r.year}`}>
                        <Pencil className="size-4" />
                      </Link>
                    </Button>
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
