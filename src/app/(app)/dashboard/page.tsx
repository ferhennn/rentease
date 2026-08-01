import type { Metadata } from "next"
import { PageHeader } from "@/components/shared/page-header"
import { SummaryCards } from "@/features/dashboard/components/summary-cards"
import { QuickActions } from "@/features/dashboard/components/quick-actions"
import { RecentActivity } from "@/features/dashboard/components/recent-activity"
import { UpcomingDue } from "@/features/dashboard/components/upcoming-due"
import { getDashboardData } from "@/features/dashboard/queries"
import { getOrCreateProperty } from "@/lib/current-property"

export const metadata: Metadata = { title: "Dashboard — RentEase" }

export default async function DashboardPage() {
  const { supabase, property, isReadOnly } = await getOrCreateProperty()
  const data = await getDashboardData(supabase, property.id)

  return (
    <>
      <PageHeader
        title="Dashboard"
        description={isReadOnly ? `${property.name} · View only` : property.name}
      />

      <div className="grid gap-8">
        <SummaryCards
          totalMonthlyRent={data.totalMonthlyRent}
          totalElectricity={data.totalElectricity}
          pendingAmount={data.pendingAmount}
          collectedThisMonth={data.collectedThisMonth}
          overdueCount={data.overdueCount}
        />

        {!isReadOnly && <QuickActions />}

        <section>
          <h2 className="mb-3 text-lg font-semibold">Upcoming Due Dates</h2>
          <UpcomingDue items={data.upcoming} />
        </section>

        <section>
          <h2 className="mb-3 text-lg font-semibold">Recent Activity</h2>
          <RecentActivity activity={data.recentActivity} />
        </section>
      </div>
    </>
  )
}
