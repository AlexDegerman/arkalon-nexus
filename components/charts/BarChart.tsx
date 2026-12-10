import { barRects, type ChartSize } from '@/lib/chartScale'
import { ChartDates, ChartEmpty } from '@/components/charts/ChartParts'
import type { ChartPoint } from '@/types/stats'

const SIZES: Record<'xs' | 'sm' | 'lg', { box: ChartSize; height: string }> = {
  xs: { box: { width: 300, height: 36 }, height: 'h-9' },
  sm: { box: { width: 300, height: 64 }, height: 'h-16' },
  lg: { box: { width: 600, height: 160 }, height: 'h-40' }
}

interface BarChartProps {
  points: ChartPoint[]
  label: string
  accentClass: string
  unit: string
  size?: 'xs' | 'sm' | 'lg'
  showDates?: boolean
}

export function BarChart({
  points,
  label,
  accentClass,
  unit,
  size = 'sm',
  showDates = false
}: BarChartProps) {
  const { box, height } = SIZES[size]

  if (points.length < 2) return <ChartEmpty height={height} />

  const rects = barRects(
    points.map((point) => point.value),
    box
  )
  const first = points[0]
  const last = points[points.length - 1]
  const total = points.reduce((sum, point) => sum + point.value, 0)

  return (
    <figure className={accentClass}>
      <svg
        viewBox={`0 0 ${box.width} ${box.height}`}
        preserveAspectRatio="none"
        role="img"
        aria-label={`${label}: ${total.toLocaleString('en-US')} ${unit} from ${first.date} to ${last.date}`}
        className={`block w-full ${height}`}
      >
        <line
          x1="0"
          y1={box.height}
          x2={box.width}
          y2={box.height}
          className="stroke-border-default"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
        />
        {rects.map((rect, index) => (
          <rect
            key={points[index].date}
            x={rect.x}
            y={rect.y}
            width={rect.width}
            height={rect.height}
            rx="1"
            fill="currentColor"
            fillOpacity="0.85"
          >
            <title>{`${points[index].date}: ${points[index].value.toLocaleString('en-US')} ${unit}`}</title>
          </rect>
        ))}
      </svg>
      {showDates && <ChartDates from={first.date} to={last.date} />}
    </figure>
  )
}
