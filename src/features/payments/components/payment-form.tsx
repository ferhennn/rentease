"use client"

import { useActionState, useTransition } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Card, CardContent } from "@/components/ui/card"
import { StatusBadge } from "@/components/shared/status-badge"
import { formatCurrency, formatMonthYear } from "@/lib/format"
import { computePaymentStatus, computeRemaining, computeTotal } from "@/lib/calculations/payment"
import { paymentFormSchema, type PaymentFormValues } from "../schema"
import type { PaymentFormState } from "../actions"

type PaymentAction = (
  prevState: PaymentFormState,
  formData: FormData
) => Promise<PaymentFormState>

export function PaymentForm({
  action,
  tenantId,
  tenantName,
  month,
  year,
  defaultValues,
}: {
  action: PaymentAction
  tenantId: string
  tenantName: string
  month: number
  year: number
  defaultValues?: Partial<PaymentFormValues>
}) {
  const [state, formAction, actionPending] = useActionState<PaymentFormState, FormData>(
    action,
    {}
  )
  const [transitionPending, startTransition] = useTransition()
  const pending = actionPending || transitionPending

  const form = useForm<PaymentFormValues>({
    resolver: zodResolver(paymentFormSchema),
    defaultValues: {
      tenant_id: tenantId,
      month,
      year,
      rent_amount: 0,
      electricity_bill: 0,
      late_fee: 0,
      discount: 0,
      amount_paid: 0,
      payment_date: new Date().toISOString().slice(0, 10),
      payment_method: "cash",
      transaction_id: "",
      notes: "",
      cancelled: false,
      ...defaultValues,
    },
  })

  const [rent, electricity, lateFee, discount, amountPaid] = form.watch([
    "rent_amount",
    "electricity_bill",
    "late_fee",
    "discount",
    "amount_paid",
  ])

  const total = computeTotal({
    rentAmount: Number(rent) || 0,
    electricityBill: Number(electricity) || 0,
    lateFee: Number(lateFee) || 0,
    discount: Number(discount) || 0,
  })
  const remaining = computeRemaining(total, Number(amountPaid) || 0)
  const liveStatus = computePaymentStatus(total, Number(amountPaid) || 0)

  function onSubmit(values: PaymentFormValues) {
    const fd = new FormData()
    Object.entries(values).forEach(([key, value]) => {
      fd.set(key, value === undefined || value === null ? "" : String(value))
    })
    startTransition(() => {
      formAction(fd)
    })
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="grid gap-5 pb-28 md:pb-4"
      >
        <Card className="bg-muted/40">
          <CardContent className="grid gap-1 py-4">
            <p className="text-sm text-muted-foreground">
              {tenantName} · {formatMonthYear(month, year)}
            </p>
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-muted-foreground">Total Due</span>
              <span className="text-2xl font-semibold">
                {formatCurrency(total)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">
                {remaining > 0 ? "Balance Remaining" : "Fully Paid"}
              </span>
              <span className="flex items-center gap-2">
                {remaining > 0 && (
                  <span className="font-medium">{formatCurrency(remaining)}</span>
                )}
                <StatusBadge status={form.watch("cancelled") ? "cancelled" : liveStatus} />
              </span>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="rent_amount"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Rent Amount (₹)</FormLabel>
                <FormControl>
                  <Input type="number" min={0} inputMode="decimal" className="h-12 text-base" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="electricity_bill"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Electricity Bill (₹)</FormLabel>
                <FormControl>
                  <Input type="number" min={0} inputMode="decimal" className="h-12 text-base" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="late_fee"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Late Fee (₹)</FormLabel>
                <FormControl>
                  <Input type="number" min={0} inputMode="decimal" className="h-12 text-base" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="discount"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Discount (₹)</FormLabel>
                <FormControl>
                  <Input type="number" min={0} inputMode="decimal" className="h-12 text-base" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="amount_paid"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Amount Paid (₹)</FormLabel>
              <FormControl>
                <Input type="number" min={0} inputMode="decimal" className="h-12 text-base" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="payment_date"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Payment Date</FormLabel>
                <FormControl>
                  <Input type="date" className="h-12 text-base" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="payment_method"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Payment Method</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger className="h-12 w-full text-base">
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="cash">Cash</SelectItem>
                    <SelectItem value="upi">UPI</SelectItem>
                    <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="transaction_id"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Transaction ID</FormLabel>
              <FormControl>
                <Input className="h-12 text-base" placeholder="Optional" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Notes</FormLabel>
              <FormControl>
                <Textarea rows={3} className="text-base" placeholder="Optional" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="cancelled"
          render={({ field }) => (
            <FormItem className="flex flex-row items-center gap-3 rounded-xl border p-4">
              <FormControl>
                <Checkbox
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  className="size-5"
                />
              </FormControl>
              <FormLabel className="!mt-0 font-normal">
                Mark this month as cancelled
              </FormLabel>
            </FormItem>
          )}
        />

        {state.error ? (
          <p role="alert" className="text-sm font-medium text-destructive">
            {state.error}
          </p>
        ) : null}

        <div className="fixed inset-x-0 bottom-16 z-40 border-t bg-background p-4 md:hidden">
          <Button type="submit" size="lg" className="h-12 w-full text-base" disabled={pending}>
            {pending ? <Loader2 className="size-5 animate-spin" /> : "Save Payment"}
          </Button>
        </div>
        <div className="hidden md:block">
          <Button type="submit" size="lg" className="h-12 text-base" disabled={pending}>
            {pending ? <Loader2 className="size-5 animate-spin" /> : "Save Payment"}
          </Button>
        </div>
      </form>
    </Form>
  )
}
