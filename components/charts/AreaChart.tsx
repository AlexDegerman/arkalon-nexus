import { areaPaths, type ChartSize } from '@/lib/chartScale'
import { ChartDates, ChartEmpty } from '@/components/charts/ChartParts'
import type { ChartPoint } from '@/types/stats'

const SIZES: Record<'sm' | 'lg', { box: ChartSize; height: string }> = {
  sm: { box: { width: 300, height: 64 }, height: 'h-16' },
  lg: { box: { width: 600, height: 160 }, height: 'h-40' }
}

interface AreaChartProps {
  points: ChartPoint[]
  label: string
  accentClass: string
  size?: 'sm' | 'lg'
  showDates?: boolean
}

export function AreaChart({
  points,
  label,
  accentClass,
  size = 'sm',
  showDates = false
}: AreaChartProps) {
  const { box, height } = SIZES[size]

  if (points.length < 2) return <ChartEmpty height={height} />

  const first = points[0]
  const last = points[points.length - 1]
  const { line, area } = areaPaths(
    points.map((point) => point.value),
    box
  )

  return (
    <figure className={accentClass}>
      <svg
        viewBox={`0 0 ${box.width} ${box.height}`}
        preserveAspectRatio="none"
        role="img"
        aria-label={`${label}: ${first.value.toLocaleString('en-US')} on ${first.date} to ${last.value.toLocaleString('en-US')} on ${last.date}`}
        className={`block w-full ${height}`}
      >
        <path d={area} fill="currentColor" fillOpacity="0.12" />
        <path
          d={line}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {showDates && <ChartDates from={first.date} to={last.date} />}
    </figure>
  )
}
