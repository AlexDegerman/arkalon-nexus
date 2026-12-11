import { afterEach, describe, expect, it, vi } from 'vitest'
import { getAppInternalUrl, getDatabaseSsl, getDatabaseUrl } from '@/lib/env'

describe('env', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('getDatabaseUrl throws an error naming DATABASE_URL when unset', () => {
    vi.stubEnv('DATABASE_URL', '')
    expect(() => getDatabaseUrl()).toThrow('DATABASE_URL')
  })

  it('getDatabaseSsl is false only for the exact string false', () => {
    vi.stubEnv('DATABASE_SSL', '')
    expect(getDatabaseSsl()).toBe(true)

    vi.stubEnv('DATABASE_SSL', 'true')
    expect(getDatabaseSsl()).toBe(true)

    vi.stubEnv('DATABASE_SSL', 'FALSE')
    expect(getDatabaseSsl()).toBe(true)

    vi.stubEnv('DATABASE_SSL', 'false')
    expect(getDatabaseSsl()).toBe(false)
  })

  it('getAppInternalUrl returns the registry URL by default', () => {
    vi.stubEnv('NEXUS_URL_RPS', '')
    expect(getAppInternalUrl('rps')).toBe('http://rps-league-backend:5000')
  })

  it('getAppInternalUrl uses NEXUS_URL_<SLUG> when set', () => {
    vi.stubEnv('NEXUS_URL_RPS', 'http://localhost:5555')
    expect(getAppInternalUrl('rps')).toBe('http://localhost:5555')
  })
})
