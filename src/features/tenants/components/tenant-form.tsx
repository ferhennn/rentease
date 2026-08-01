"use client"

import { useActionState, useTransition } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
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
import {
  DEFAULT_TENANT_FORM_VALUES,
  tenantFormSchema,
  type TenantFormValues,
} from "../schema"
import type { TenantFormState } from "../actions"

type TenantAction = (
  prevState: TenantFormState,
  formData: FormData
) => Promise<TenantFormState>

export function TenantForm({
  action,
  defaultValues,
  submitLabel,
  showStatusField = false,
}: {
  action: TenantAction
  defaultValues?: Partial<TenantFormValues>
  submitLabel: string
  showStatusField?: boolean
}) {
  const [state, formAction, actionPending] = useActionState<TenantFormState, FormData>(
    action,
    {}
  )
  const [transitionPending, startTransition] = useTransition()
  const pending = actionPending || transitionPending

  const form = useForm<TenantFormValues>({
    resolver: zodResolver(tenantFormSchema),
    defaultValues: { ...DEFAULT_TENANT_FORM_VALUES, ...defaultValues },
  })

  function onSubmit(values: TenantFormValues) {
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
        <FormField
          control={form.control}
          name="full_name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Full Name</FormLabel>
              <FormControl>
                <Input className="h-12 text-base" placeholder="e.g. Rahul Sharma" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="room_number"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Room Number</FormLabel>
                <FormControl>
                  <Input className="h-12 text-base" placeholder="101" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="rent_due_day"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Rent Due Day</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    min={1}
                    max={28}
                    className="h-12 text-base"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="phone"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Phone Number</FormLabel>
              <FormControl>
                <Input
                  type="tel"
                  inputMode="numeric"
                  className="h-12 text-base"
                  placeholder="9876543210"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="whatsapp_number"
          render={({ field }) => (
            <FormItem>
              <FormLabel>WhatsApp Number</FormLabel>
              <FormControl>
                <Input
                  type="tel"
                  inputMode="numeric"
                  className="h-12 text-base"
                  placeholder="9876543210"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="monthly_rent"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Monthly Rent (₹)</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    min={0}
                    inputMode="decimal"
                    className="h-12 text-base"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="security_deposit"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Security Deposit (₹)</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    min={0}
                    inputMode="decimal"
                    className="h-12 text-base"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="agreement_start"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Agreement Start</FormLabel>
                <FormControl>
                  <Input type="date" className="h-12 text-base" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="agreement_end"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Agreement End</FormLabel>
                <FormControl>
                  <Input type="date" className="h-12 text-base" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="emergency_contact"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Emergency Contact</FormLabel>
              <FormControl>
                <Input
                  type="tel"
                  inputMode="numeric"
                  className="h-12 text-base"
                  placeholder="Optional"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {showStatusField ? (
          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Status</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger className="h-12 w-full text-base">
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                    <SelectItem value="archived">Archived</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        ) : null}

        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Notes</FormLabel>
              <FormControl>
                <Textarea
                  rows={4}
                  className="text-base"
                  placeholder="Anything else worth remembering"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {state.error ? (
          <p role="alert" className="text-sm font-medium text-destructive">
            {state.error}
          </p>
        ) : null}

        <div className="fixed inset-x-0 bottom-16 z-40 border-t bg-background p-4 md:hidden">
          <Button
            type="submit"
            size="lg"
            className="h-12 w-full text-base"
            disabled={pending}
          >
            {pending ? <Loader2 className="size-5 animate-spin" /> : submitLabel}
          </Button>
        </div>
        <div className="hidden md:block">
          <Button
            type="submit"
            size="lg"
            className="h-12 text-base"
            disabled={pending}
          >
            {pending ? <Loader2 className="size-5 animate-spin" /> : submitLabel}
          </Button>
        </div>
      </form>
    </Form>
  )
}
