"use client"

import { useActionState, useEffect, useMemo, useRef, useState, useTransition } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Camera, Loader2, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form"
import { Card, CardContent } from "@/components/ui/card"
import { formatCurrency, formatMonthYear } from "@/lib/format"
import { computeElectricityBill, computeUnitsConsumed } from "@/lib/calculations/electricity"
import { compressImage } from "@/lib/image-compress"
import { readingFormSchema, type ReadingFormValues } from "../schema"
import type { ReadingFormState } from "../actions"

function MeterPhotoInput({
  label,
  file,
  onChange,
}: {
  label: string
  file: File | null
  onChange: (file: File | null) => void
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const previewUrl = useMemo(() => (file ? URL.createObjectURL(file) : null), [file])

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  return (
    <div>
      <p className="mb-2 text-sm font-medium">{label} (optional)</p>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => onChange(e.target.files?.[0] ?? null)}
      />
      {previewUrl ? (
        <div className="relative inline-block">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={previewUrl}
            alt={label}
            className="h-28 w-28 rounded-xl border object-cover"
          />
          <button
            type="button"
            onClick={() => {
              onChange(null)
              if (inputRef.current) inputRef.current.value = ""
            }}
            className="absolute -right-2 -top-2 flex size-7 items-center justify-center rounded-full bg-destructive text-destructive-foreground"
            aria-label={`Remove ${label}`}
          >
            <X className="size-4" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex h-28 w-28 flex-col items-center justify-center gap-1 rounded-xl border border-dashed text-muted-foreground"
        >
          <Camera className="size-6" />
          <span className="text-xs">Add Photo</span>
        </button>
      )}
    </div>
  )
}

type ReadingAction = (
  prevState: ReadingFormState,
  formData: FormData
) => Promise<ReadingFormState>

export function ReadingForm({
  action,
  tenantId,
  tenantName,
  month,
  year,
  previousReadingLocked,
  defaultValues,
}: {
  action: ReadingAction
  tenantId: string
  tenantName: string
  month: number
  year: number
  previousReadingLocked: boolean
  defaultValues?: Partial<ReadingFormValues>
}) {
  const [state, formAction, actionPending] = useActionState<ReadingFormState, FormData>(
    action,
    {}
  )
  const [transitionPending, startTransition] = useTransition()
  const [compressing, setCompressing] = useState(false)
  const pending = actionPending || transitionPending || compressing

  const [beforeFile, setBeforeFile] = useState<File | null>(null)
  const [afterFile, setAfterFile] = useState<File | null>(null)
  const [photoDate, setPhotoDate] = useState(
    defaultValues?.reading_date || new Date().toISOString().slice(0, 10)
  )

  const form = useForm<ReadingFormValues>({
    resolver: zodResolver(readingFormSchema),
    defaultValues: {
      tenant_id: tenantId,
      month,
      year,
      previous_reading: 0,
      current_reading: 0,
      price_per_unit: 8,
      reading_date: new Date().toISOString().slice(0, 10),
      notes: "",
      ...defaultValues,
    },
  })

  const [previous, current, pricePerUnit] = form.watch([
    "previous_reading",
    "current_reading",
    "price_per_unit",
  ])

  const units = computeUnitsConsumed(Number(previous) || 0, Number(current) || 0)
  const bill = computeElectricityBill(units, Number(pricePerUnit) || 0)

  async function onSubmit(values: ReadingFormValues) {
    const fd = new FormData()
    Object.entries(values).forEach(([key, value]) => {
      fd.set(key, value === undefined || value === null ? "" : String(value))
    })

    if (beforeFile || afterFile) {
      setCompressing(true)
      try {
        if (beforeFile) {
          const compressed = await compressImage(beforeFile)
          fd.set("before_image", new File([compressed], "before.jpg", { type: "image/jpeg" }))
        }
        if (afterFile) {
          const compressed = await compressImage(afterFile)
          fd.set("after_image", new File([compressed], "after.jpg", { type: "image/jpeg" }))
        }
        fd.set("photo_date", photoDate)
      } finally {
        setCompressing(false)
      }
    }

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
              <span className="text-sm text-muted-foreground">Units Consumed</span>
              <span className="text-2xl font-semibold">
                {units < 0 ? "—" : units}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Electricity Bill</span>
              <span className="font-medium">{formatCurrency(units < 0 ? 0 : bill)}</span>
            </div>
          </CardContent>
        </Card>

        <FormField
          control={form.control}
          name="previous_reading"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Previous Reading</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  min={0}
                  inputMode="decimal"
                  className="h-12 text-base"
                  readOnly={previousReadingLocked}
                  disabled={previousReadingLocked}
                  {...field}
                />
              </FormControl>
              {previousReadingLocked ? (
                <FormDescription>Taken from the last recorded reading</FormDescription>
              ) : null}
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="current_reading"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Current Reading</FormLabel>
              <FormControl>
                <Input type="number" min={0} inputMode="decimal" className="h-12 text-base" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="price_per_unit"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Price Per Unit (₹)</FormLabel>
              <FormControl>
                <Input type="number" min={0} step="0.01" inputMode="decimal" className="h-12 text-base" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="reading_date"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Reading Date</FormLabel>
              <FormControl>
                <Input type="date" className="h-12 text-base" {...field} />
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

        <div className="grid gap-2">
          <label htmlFor="photo_date" className="text-sm font-medium">
            Photo Date (when taken)
          </label>
          <Input
            id="photo_date"
            type="date"
            className="h-12 text-base"
            value={photoDate}
            onChange={(e) => setPhotoDate(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <MeterPhotoInput label="Meter Photo — Before" file={beforeFile} onChange={setBeforeFile} />
          <MeterPhotoInput label="Meter Photo — After" file={afterFile} onChange={setAfterFile} />
        </div>

        {state.error ? (
          <p role="alert" className="text-sm font-medium text-destructive">
            {state.error}
          </p>
        ) : null}

        <div className="fixed inset-x-0 bottom-16 z-40 border-t bg-background p-4 md:hidden">
          <Button type="submit" size="lg" className="h-12 w-full text-base" disabled={pending}>
            {pending ? <Loader2 className="size-5 animate-spin" /> : "Save Reading"}
          </Button>
        </div>
        <div className="hidden md:block">
          <Button type="submit" size="lg" className="h-12 text-base" disabled={pending}>
            {pending ? <Loader2 className="size-5 animate-spin" /> : "Save Reading"}
          </Button>
        </div>
      </form>
    </Form>
  )
}
