import type { Metadata } from "next"
import { LogOut } from "lucide-react"
import { PageHeader } from "@/components/shared/page-header"
import { ReadOnlyNotice } from "@/components/shared/read-only-notice"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/shared/theme-toggle"
import { SettingsForm } from "@/features/settings/components/settings-form"
import { getOrCreateProperty } from "@/lib/current-property"
import { signOut } from "@/lib/auth-actions"

export const metadata: Metadata = { title: "Settings — RentEase" }

export default async function SettingsPage() {
  const { property, isReadOnly } = await getOrCreateProperty()

  return (
    <>
      <PageHeader title="Settings" />

      <div className="grid gap-5">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Property</CardTitle>
          </CardHeader>
          <CardContent>
            {isReadOnly ? (
              <ReadOnlyNotice message="You have view-only access and can't change settings." />
            ) : (
              <SettingsForm
                defaultValues={{
                  name: property.name,
                  default_rent_due_day: property.default_rent_due_day,
                  default_electricity_price: property.default_electricity_price,
                }}
              />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Currency</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Indian Rupee (₹ INR) — used across all amounts in the app.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Appearance</CardTitle>
          </CardHeader>
          <CardContent>
            <ThemeToggle />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Backup</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Automatic backups are coming in a future update. Your data is
              already safely stored and backed up by Supabase.
            </p>
          </CardContent>
        </Card>

        <form action={signOut} className="md:hidden">
          <Button
            type="submit"
            variant="outline"
            size="lg"
            className="h-12 w-full text-base text-destructive"
          >
            <LogOut className="size-5" /> Log Out
          </Button>
        </form>
      </div>
    </>
  )
}
