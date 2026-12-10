import { Header } from '@/components/layout/Header'
import { AppCard } from '@/components/overview/AppCard'
import { HeroRow } from '@/components/overview/HeroRow'
import { MilestoneList } from '@/components/overview/MilestoneList'
import { PulseFeed } from '@/components/overview/PulseFeed'
import { TrackingNotice } from '@/components/overview/TrackingNotice'
import { AutoRefresh } from '@/components/ui/AutoRefresh'
import { getOverview } from '@/lib/queries'

export const dynamic = 'force-dynamic'

export default async function OverviewPage() {
  const view = await getOverview()

  return (
    <>
      <AutoRefresh />
      <Header updatedAt={view.updatedAt} chips={view.chips} />
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-3 pb-20 sm:gap-4 sm:px-4">
        {!view.hasData ? (
          <p className="panel p-4 text-sm text-text-muted">
            Waiting for the first collection. Numbers appear here within a few
            minutes.
          </p>
        ) : (
          <>
            {view.hero && (
              <HeroRow hero={view.hero} shares={view.playtimeSplit} />
            )}
            <TrackingNotice asOf={view.updatedAt} />
            <div className="grid grid-cols-1 gap-3 sm:gap-4 lg:grid-cols-3">
              <section
                aria-label="Apps"
                className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:col-span-2"
              >
                {view.cards.map((card) => (
                  <AppCard key={card.slug} card={card} />
                ))}
              </section>
              <div className="flex flex-col gap-4">
                <PulseFeed lines={view.pulse} />
                <MilestoneList milestones={view.milestones} />
              </div>
            </div>
          </>
        )}
      </main>
    </>
  )
}
