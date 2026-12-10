import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import type { CSSProperties, ReactNode } from 'react'
import { APPS, toAppSlug } from '@/constants/apps'
import { APP_STYLES } from '@/constants/appStyles'
import { AreaChart } from '@/components/charts/AreaChart'
import { BarChart } from '@/components/charts/BarChart'
import { AboutSection } from '@/components/detail/AboutSection'
import { DetailHeader } from '@/components/detail/DetailHeader'
import { DistributionBars } from '@/components/detail/DistributionBars'
import { MetricGroups } from '@/components/detail/MetricGroups'
import { PlayerTiles } from '@/components/detail/PlayerTiles'
import { Header } from '@/components/layout/Header'
import { AutoRefresh } from '@/components/ui/AutoRefresh'
import { getAppDetail, getOverview } from '@/lib/queries'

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

function ChartPanel({
  title,
  glow,
  children
}: {
  title: string
  glow: string
  children: ReactNode
}) {
  return (
    <section className="panel p-4">
      <h2 className="label-mono mb-3 text-(--glow)">{title}</h2>
      <div style={{ color: glow, filter: `drop-shadow(0 0 4px ${glow}66)` }}>
        {children}
      </div>
    </section>
  )
}

export default async function AppDetailPage({ params }: PageProps) {
  const slug = toAppSlug((await params).slug)
  if (!slug) notFound()

  const [view, overview] = await Promise.all([
    getAppDetail(slug),
    getOverview()
  ])
  const glow = APP_STYLES[slug].glow
  const unit = view.activityTitle.startsWith('Hours') ? 'hours' : 'new players'

  return (
    <>
      <AutoRefresh />
      <Header updatedAt={view.asOf} chips={overview.chips} active={slug} />
      <main
        className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-3 pb-20 sm:gap-4 sm:px-4"
        style={{ '--glow': glow } as CSSProperties}
      >
        <DetailHeader view={view} />

        {!view.hasData ? (
          <p className="panel p-4 text-sm text-text-muted">
            No data collected for this app yet.
          </p>
        ) : (
          <>
            <PlayerTiles players={view.players} playtime={view.playtime} />

            <div className="grid grid-cols-1 gap-3 sm:gap-4 lg:grid-cols-2">
              <ChartPanel title="Players, 30 days" glow={glow}>
                <AreaChart
                  points={view.playersChart}
                  label="Players over 30 days"
                  accentClass=""
                  size="sm"
                  showDates
                />
              </ChartPanel>
              <ChartPanel title={view.activityTitle} glow={glow}>
                <BarChart
                  points={view.activity}
                  label={view.activityTitle}
                  accentClass=""
                  unit={unit}
                  size="sm"
                  showDates
                />
              </ChartPanel>
            </div>

            <div className="columns-1 gap-4 md:columns-2 lg:columns-3">
              <MetricGroups slug={slug} groups={view.groups} />
              <DistributionBars distributions={view.distributions} />
            </div>

            <AboutSection entries={view.about} />
          </>
        )}
      </main>
    </>
  )
}
