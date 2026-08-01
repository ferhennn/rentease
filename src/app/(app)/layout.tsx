import { AppShell } from "@/components/layout/app-shell"
import { getOrCreateProperty } from "@/lib/current-property"

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { property } = await getOrCreateProperty()

  return <AppShell propertyName={property.name}>{children}</AppShell>
}
