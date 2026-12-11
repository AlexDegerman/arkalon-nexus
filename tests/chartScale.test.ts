import { describe, expect, it } from 'vitest'
import { areaPaths, barRects } from '@/lib/chartScale'

describe('chartScale', () => {
  it('areaPaths draws a flat series at mid height', () => {
    const { line } = areaPaths([5, 5, 5], { width: 100, height: 60 })
    expect(line).toBe('M0.0 30.0 L50.0 30.0 L100.0 30.0')
  })

  it('areaPaths maps the minimum to the bottom inset and the maximum to the top inset', () => {
    const { line } = areaPaths([0, 10], { width: 100, height: 60 }, 4)
    expect(line).toBe('M0.0 56.0 L100.0 4.0')
  })

  it('areaPaths spreads points across the full width', () => {
    const { line } = areaPaths([1, 2, 3, 4], { width: 300, height: 60 })
    const xs = line.split(' ').filter((_, index) => index % 2 === 0)
    expect(xs).toEqual(['M0.0', 'L100.0', 'L200.0', 'L300.0'])
  })

  it('areaPaths with a single value produces no NaN', () => {
    const { line, area } = areaPaths([42], { width: 100, height: 60 })
    expect(line).not.toContain('NaN')
    expect(area).not.toContain('NaN')
  })

  it('areaPaths closes the area path through both bottom corners', () => {
    const { area } = areaPaths([1, 3], { width: 100, height: 60 })
    expect(area.endsWith('L100 60 L0 60 Z')).toBe(true)
  })

  it('barRects makes the tallest bar height - 2', () => {
    const rects = barRects([10, 50, 25], { width: 300, height: 64 })
    expect(rects[1].height).toBe(62)
  })

  it('barRects gives zero heights when all values are zero', () => {
    const rects = barRects([0, 0, 0], { width: 300, height: 64 })
    expect(rects.every((rect) => rect.height === 0)).toBe(true)
  })

  it('barRects sizes each bar to slot * (1 - gap) and centers it in its slot', () => {
    const rects = barRects([10, 20, 30], { width: 300, height: 64 }, 0.25)
    expect(rects[0].width).toBe(75)
    expect(rects[0].x).toBe(12.5)
    expect(rects[1].x).toBe(112.5)
    expect(rects[2].x).toBe(212.5)
  })

  it('barRects anchors every bar to the bottom', () => {
    const size = { width: 300, height: 64 }
    const rects = barRects([0, 15, 30], size)
    for (const rect of rects) {
      expect(rect.y + rect.height).toBe(size.height)
    }
  })
})
