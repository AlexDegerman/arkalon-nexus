import 'server-only'
import { createHash, timingSafeEqual } from 'crypto'
import { getInternalSecret } from '@/lib/env'

function digest(value: string): Buffer {
  return createHash('sha256').update(value).digest()
}

export function isValidInternalSecret(provided: string | null): boolean {
  if (!provided) return false
  return timingSafeEqual(digest(provided), digest(getInternalSecret()))
}
