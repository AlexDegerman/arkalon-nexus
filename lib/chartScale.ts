export interface ChartSize {
  width: number
  height: number
}

export interface BarRect {
  x: number
  y: number
  width: number
  height: number
}

export function areaPaths(
  values: number[],
  size: ChartSize,
  inset = 4
): { line: string; area: string } {
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min
  const innerHeight = size.height - inset * 2
  const stepX = values.length > 1 ? size.width / (values.length - 1) : 0

  const coords = values.map((value, index) => {
    const x = index * stepX
    const y =
      span === 0
        ? size.height / 2
        : inset + innerHeight - ((value - min) / span) * innerHeight
    return { x, y }
  })

  const line = coords
    .map(
      (point, index) =>
        `${index === 0 ? 'M' : 'L'}${point.x.toFixed(1)} ${point.y.toFixed(1)}`
    )
    .join(' ')
  const area = `${line} L${size.width} ${size.height} L0 ${size.height} Z`

  return { line, area }
}

export function barRects(
  values: number[],
  size: ChartSize,
  gap = 0.25
): BarRect[] {
  const max = Math.max(...values, 0)
  const slot = size.width / values.length
  const width = slot * (1 - gap)

  return values.map((value, index) => {
    const height = max === 0 ? 0 : (value / max) * (size.height - 2)
    return {
      x: index * slot + (slot - width) / 2,
      y: size.height - height,
      width,
      height
    }
  })
}
