import { afterEach, describe, expect, it, vi } from 'vitest'
import { isValidInternalSecret } from '@/lib/secret'

describe('secret', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('returns false for null and empty input', () => {
    vi.stubEnv('INTERNAL_SERVICE_SECRET', 'test-secret')
    expect(isValidInternalSecret(null)).toBe(false)
    expect(isValidInternalSecret('')).toBe(false)
  })

  it('returns false for a wrong secret', () => {
    vi.stubEnv('INTERNAL_SERVICE_SECRET', 'test-secret')
    expect(isValidInternalSecret('wrong-secret')).toBe(false)
  })

  it('returns false for a different-length secret without throwing', () => {
    vi.stubEnv('INTERNAL_SERVICE_SECRET', 'test-secret')
    expect(isValidInternalSecret('short')).toBe(false)
    expect(isValidInternalSecret('a-much-longer-secret-value')).toBe(false)
  })

  it('returns true for the exact secret', () => {
    vi.stubEnv('INTERNAL_SERVICE_SECRET', 'test-secret')
    expect(isValidInternalSecret('test-secret')).toBe(true)
  })

  it('throws when INTERNAL_SERVICE_SECRET is unset', () => {
    vi.stubEnv('INTERNAL_SERVICE_SECRET', '')
    expect(() => isValidInternalSecret('test-secret')).toThrow(
      'INTERNAL_SERVICE_SECRET'
    )
  })
})
