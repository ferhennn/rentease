"use client"

import { MessageCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { formatMonthYear, formatDate } from "@/lib/format"
import {
  buildPaidMessage,
  buildPartialMessage,
  buildPendingMessage,
  buildWhatsAppLink,
} from "@/lib/whatsapp"
import { logReminderOpened } from "../actions"
import type { PaymentStatus } from "@/lib/supabase/database.types"

export function SendReminderButton({
  tenantId,
  tenantName,
  whatsappNumber,
  month,
  year,
  dueDay,
  rentAmount,
  electricityBill,
  total,
  amountPaid,
  remaining,
  status,
  variant = "outline",
  className,
}: {
  tenantId: string
  tenantName: string
  whatsappNumber: string
  month: number
  year: number
  dueDay: number
  rentAmount: number
  electricityBill: number
  total: number
  amountPaid: number
  remaining: number
  status?: PaymentStatus | null
  variant?: "outline" | "default" | "ghost"
  className?: string
}) {
  const monthYear = formatMonthYear(month, year)
  const dueDateLabel = formatDate(new Date(year, month - 1, dueDay), "dd MMMM yyyy")

  const shared = {
    tenantName,
    monthYear,
    rent: rentAmount,
    electricity: electricityBill,
    total,
    dueDateLabel,
  }

  const message =
    status === "paid"
      ? buildPaidMessage(shared)
      : status === "partial"
        ? buildPartialMessage({ ...shared, amountPaid, remaining })
        : buildPendingMessage(shared)

  const href = buildWhatsAppLink(whatsappNumber, message)

  return (
    <Button
      asChild
      variant={variant}
      size="lg"
      className={className ?? "h-12 text-base"}
      onClick={() => {
        logReminderOpened(tenantId, tenantName)
      }}
    >
      <a href={href} target="_blank" rel="noreferrer">
        <MessageCircle className="size-5" /> Send Reminder
      </a>
    </Button>
  )
}
