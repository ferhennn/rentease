"use client"

import { useActionState, useEffect, useTransition } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { updateSettings, type SettingsFormState } from "../actions"
import { settingsFormSchema, type SettingsFormValues } from "../schema"

export function SettingsForm({
  defaultValues,
}: {
  defaultValues: SettingsFormValues
}) {
  const [state, formAction, actionPending] = useActionState<SettingsFormState, FormData>(
    updateSettings,
    {}
  )
  const [transitionPending, startTransition] = useTransition()
  const pending = actionPending || transitionPending

  const form = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsFormSchema),
    defaultValues,
  })

  useEffect(() => {
    if (state.success) toast.success("Settings saved")
  }, [state.success])

  function onSubmit(values: SettingsFormValues) {
    const fd = new FormData()
    Object.entries(values).forEach(([key, value]) => fd.set(key, String(value)))
    startTransition(() => {
      formAction(fd)
    })
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-5">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Property Name</FormLabel>
              <FormControl>
                <Input className="h-12 text-base" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="default_rent_due_day"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Default Rent Due Day</FormLabel>
              <FormControl>
                <Input type="number" min={1} max={28} className="h-12 text-base" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="default_electricity_price"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Default Electricity Price (₹ per unit)</FormLabel>
              <FormControl>
                <Input type="number" min={0} step="0.01" className="h-12 text-base" {...field} />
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

        <Button type="submit" size="lg" className="h-12 w-full text-base sm:w-auto" disabled={pending}>
          {pending ? <Loader2 className="size-5 animate-spin" /> : "Save Settings"}
        </Button>
      </form>
    </Form>
  )
}
