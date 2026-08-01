"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { Pencil } from "lucide-react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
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
import { StatusBadge } from "@/components/shared/status-badge"
import { EmptyState } from "@/components/shared/empty-state"
import { formatCurrency, formatMonthYear } from "@/lib/format"
import { Receipt } from "lucide-react"
import type { Payment } from "../queries"

export function PaymentHistoryList({ payments }: { payments: Payment[] }) {
  const [year, setYear] = useState("all")
  const [status, setStatus] = useState("all")

  const years = useMemo(
    () => Array.from(new Set(payments.map((p) => p.year))).sort((a, b) => b - a),
    [payments]
  )

  const filtered = useMemo(
    () =>
      payments.filter((p) => {
        if (year !== "all" && String(p.year) !== year) return false
        if (status !== "all" && p.status !== status) return false
        return true
      }),
    [payments, year, status]
  )

  if (payments.length === 0) {
    return (
      <EmptyState
        icon={Receipt}
        title="No payments yet"
        description="Recorded payments for this tenant will appear here."
      />
    )
  }

  return (
    <div className="grid gap-4">
      <div className="flex gap-3">
        <Select value={year} onValueChange={setYear}>
          <SelectTrigger className="h-11 w-32 text-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Years</SelectItem>
            {years.map((y) => (
              <SelectItem key={y} value={String(y)}>
                {y}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="h-11 w-36 text-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="paid">Paid</SelectItem>
            <SelectItem value="partial">Partial</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-3 md:hidden">
        {filtered.map((p) => (
          <Card key={p.id} className="p-4">
            <div className="flex items-center justify-between">
              <p className="font-semibold">{formatMonthYear(p.month, p.year)}</p>
              <StatusBadge status={p.status} />
            </div>
            <div className="mt-2 grid grid-cols-2 gap-y-1 text-sm text-muted-foreground">
              <span>Total</span>
              <span className="text-right text-foreground">{formatCurrency(p.total)}</span>
              <span>Paid</span>
              <span className="text-right text-foreground">{formatCurrency(p.amount_paid)}</span>
              <span>Balance</span>
              <span className="text-right text-foreground">{formatCurrency(p.remaining_amount)}</span>
            </div>
            <Button asChild variant="outline" size="sm" className="mt-3 h-9 w-full">
              <Link href={`/payments/record?tenant=${p.tenant_id}&month=${p.month}&year=${p.year}`}>
                <Pencil className="size-4" /> Edit
              </Link>
            </Button>
          </Card>
        ))}
      </div>

      <div className="hidden overflow-hidden rounded-2xl border md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Month</TableHead>
              <TableHead className="text-right">Rent</TableHead>
              <TableHead className="text-right">Electricity</TableHead>
              <TableHead className="text-right">Total</TableHead>
              <TableHead className="text-right">Paid</TableHead>
              <TableHead className="text-right">Balance</TableHead>
              <TableHead>Status</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="font-medium">
                  {formatMonthYear(p.month, p.year)}
                </TableCell>
                <TableCell className="text-right">{formatCurrency(p.rent_amount)}</TableCell>
                <TableCell className="text-right">{formatCurrency(p.electricity_bill)}</TableCell>
                <TableCell className="text-right">{formatCurrency(p.total)}</TableCell>
                <TableCell className="text-right">{formatCurrency(p.amount_paid)}</TableCell>
                <TableCell className="text-right">{formatCurrency(p.remaining_amount)}</TableCell>
                <TableCell>
                  <StatusBadge status={p.status} />
                </TableCell>
                <TableCell>
                  <Button asChild variant="ghost" size="icon" className="size-9">
                    <Link href={`/payments/record?tenant=${p.tenant_id}&month=${p.month}&year=${p.year}`}>
                      <Pencil className="size-4" />
                    </Link>
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
