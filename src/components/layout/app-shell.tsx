import { SidebarNav } from "./sidebar-nav"
import { BottomNav } from "./bottom-nav"

export function AppShell({
  propertyName,
  children,
}: {
  propertyName: string
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-svh w-full">
      <SidebarNav propertyName={propertyName} />
      <div className="flex min-w-0 flex-1 flex-col">
        <main className="flex-1 px-4 pb-24 pt-6 md:px-8 md:pb-10 md:pt-8">
          <div className="mx-auto w-full max-w-5xl">{children}</div>
        </main>
      </div>
      <BottomNav />
    </div>
  )
}
