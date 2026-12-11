import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { BigValue } from '@/components/ui/BigValue'

describe('BigValue', () => {
  it('counts below 10 render plain with no tier class', () => {
    const html = renderToStaticMarkup(<BigValue value="9" />)
    expect(html).toContain('>9<')
    expect(html).not.toContain('g-')
  })

  it('counts use the count ladder', () => {
    const html = renderToStaticMarkup(<BigValue value="2500" />)
    expect(html).toContain('class="g-b2"')
    expect(html).toContain('2,500')
  })

  it('bigint values use the Labs ladder', () => {
    const low = renderToStaticMarkup(<BigValue value="500" kind="bigint" />)
    const k1 = renderToStaticMarkup(<BigValue value="1000" kind="bigint" />)

    expect(low).not.toContain('g-')
    expect(k1).toContain('class="g-k1"')
  })

  it('the exact value is in title only from one million up to 10^33', () => {
    const below = renderToStaticMarkup(<BigValue value="999999" />)
    const atMin = renderToStaticMarkup(<BigValue value="1000000" />)

    expect(below).not.toContain('title=')
    expect(atMin).toContain('title="1,000,000"')
  })

  it('values from 10^33 render in scientific notation with no title', () => {
    const html = renderToStaticMarkup(
      <BigValue value={`1${'0'.repeat(33)}`} kind="bigint" />
    )

    expect(html).toContain('1.00e33')
    expect(html).not.toContain('title=')
  })

  it('decimal values render raw with no tier class and no title', () => {
    const html = renderToStaticMarkup(
      <BigValue value="1234567.89" kind="decimal" />
    )

    expect(html).toContain('1234567.89')
    expect(html).not.toContain('g-')
    expect(html).not.toContain('title=')
  })

  it('seconds values render the h suffix', () => {
    const html = renderToStaticMarkup(<BigValue value="42" kind="seconds" />)
    expect(html).toContain('>42<')
    expect(html).toContain('>h<')
  })
})
