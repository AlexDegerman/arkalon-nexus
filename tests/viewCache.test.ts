import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { clearView, readView } from '@/lib/viewCache'

describe('viewCache', () => {
  beforeEach(() => {
    clearView()
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-10T12:00:00.000Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('calls the loader once per key within 30 seconds', async () => {
    const load = vi.fn().mockResolvedValue('data')

    await expect(readView('overview', load)).resolves.toBe('data')
    vi.advanceTimersByTime(29_999)
    await expect(readView('overview', load)).resolves.toBe('data')

    expect(load).toHaveBeenCalledTimes(1)
  })

  it('calls the loader again after 30 seconds', async () => {
    const load = vi
      .fn()
      .mockResolvedValueOnce('first')
      .mockResolvedValueOnce('second')

    await expect(readView('overview', load)).resolves.toBe('first')
    vi.advanceTimersByTime(30_000)
    await expect(readView('overview', load)).resolves.toBe('second')

    expect(load).toHaveBeenCalledTimes(2)
  })

  it('evicts a failed load so the next call retries', async () => {
    const load = vi
      .fn()
      .mockRejectedValueOnce(new Error('fail'))
      .mockResolvedValueOnce('recovered')

    await expect(readView('overview', load)).rejects.toThrow('fail')
    await expect(readView('overview', load)).resolves.toBe('recovered')
    expect(load).toHaveBeenCalledTimes(2)
  })

  it('clearView forces a reload', async () => {
    const load = vi
      .fn()
      .mockResolvedValueOnce('first')
      .mockResolvedValueOnce('second')

    await expect(readView('overview', load)).resolves.toBe('first')
    clearView()
    await expect(readView('overview', load)).resolves.toBe('second')
    expect(load).toHaveBeenCalledTimes(2)
  })

  it('different keys load independently', async () => {
    const loadOverview = vi.fn().mockResolvedValue('overview-data')
    const loadRps = vi.fn().mockResolvedValue('rps-data')

    await expect(readView('overview', loadOverview)).resolves.toBe(
      'overview-data'
    )
    await expect(readView('detail:rps', loadRps)).resolves.toBe('rps-data')

    expect(loadOverview).toHaveBeenCalledTimes(1)
    expect(loadRps).toHaveBeenCalledTimes(1)
  })
})
