import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { APPS, toAppSlug } from '@/constants/apps'
import { AreaChart } from '@/components/charts/AreaChart'
import { BarChart } from '@/components/charts/BarChart'
import { AboutSection } from '@/components/detail/AboutSection'
import { DetailHeader } from '@/components/detail/DetailHeader'
import { DistributionBars } from '@/components/detail/DistributionBars'
import { MetricGroups } from '@/components/detail/MetricGroups'
import { PlayerTiles } from '@/components/detail/PlayerTiles'
import { Header } from '@/components/layout/Header'
import { AutoRefresh } from '@/components/ui/AutoRefresh'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { getAppDetail } from '@/lib/queries'

export const dynamic = 'force-dynamic'

interface PageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({
  params
}: PageProps): Promise<Metadata> {
  const slug = toAppSlug((await params).slug)
  return {
    title: slug ? `${APPS[slug].name} | Arkalon Nexus` : 'Arkalon Nexus'
  }
}

export default async function AppDetailPage({ params }: PageProps) {
  const slug = toAppSlug((await params).slug)
  if (!slug) notFound()

  const view = await getAppDetail(slug)
  const accent = APPS[slug].accent.text
  const unit = view.activityTitle.startsWith('Hours') ? 'hours' : 'new players'

  return (
    <>
      <AutoRefresh />
      <Header updatedAt={view.asOf} />
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 pb-24">
        <DetailHeader view={view} />

        {!view.hasData ? (
          <p className="text-sm text-text-secondary">
            No data collected for this app yet.
          </p>
        ) : (
          <>
            <PlayerTiles players={view.players} playtime={view.playtime} />

            <div className="grid gap-8 md:grid-cols-2">
              <section>
                <SectionTitle>Players, 30 days</SectionTitle>
                <AreaChart
                  points={view.playersChart}
                  label="Players over 30 days"
                  accentClass={accent}
                  size="lg"
                  showDates
                />
              </section>
              <section>
                <SectionTitle>{view.activityTitle}</SectionTitle>
                <BarChart
                  points={view.activity}
                  label={view.activityTitle}
                  accentClass={accent}
                  unit={unit}
                  size="lg"
                  showDates
                />
              </section>
            </div>

            <MetricGroups groups={view.groups} />
            <DistributionBars slug={slug} distributions={view.distributions} />
            <AboutSection entries={view.about} />
          </>
        )}
      </main>
    </>
  )
}
