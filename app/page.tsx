import { Header } from '@/components/layout/Header'
import { StatusChips } from '@/components/layout/StatusChips'
import { AppCard } from '@/components/overview/AppCard'
import { HeroRow } from '@/components/overview/HeroRow'
import { MilestoneList } from '@/components/overview/MilestoneList'
import { PlaytimeSplit } from '@/components/overview/PlaytimeSplit'
import { PulseFeed } from '@/components/overview/PulseFeed'
import { AutoRefresh } from '@/components/ui/AutoRefresh'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { getOverview } from '@/lib/queries'

export const dynamic = 'force-dynamic'

export default async function OverviewPage() {
  const view = await getOverview()

  return (
    <>
      <AutoRefresh />
      <Header updatedAt={view.updatedAt} />
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 pb-24">
        <StatusChips chips={view.chips} />

        {!view.hasData ? (
          <p className="text-sm text-text-secondary">
            Waiting for the first collection. Numbers appear here within a few
            minutes.
          </p>
        ) : (
          <>
            {view.hero && <HeroRow hero={view.hero} />}
            <PlaytimeSplit shares={view.playtimeSplit} />

            <section>
              <SectionTitle>Apps</SectionTitle>
              <div className="grid gap-4 md:grid-cols-2">
                {view.cards.map((card) => (
                  <AppCard key={card.slug} card={card} />
                ))}
              </div>
            </section>

            <div className="grid gap-8 md:grid-cols-2">
              <section>
                <SectionTitle>Pulse, last 24 hours</SectionTitle>
                <PulseFeed lines={view.pulse} />
              </section>
              <section>
                <SectionTitle>Milestones</SectionTitle>
                <MilestoneList milestones={view.milestones} />
              </section>
            </div>
          </>
        )}
      </main>
    </>
  )
}
