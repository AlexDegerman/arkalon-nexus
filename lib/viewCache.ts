import 'server-only'
import type { AppSlug } from '@/constants/apps'

const TTL_MS = 30_000

export type ViewKey = 'overview' | `detail:${AppSlug}`

interface ViewEntry {
  value: Promise<unknown>
  expiresAt: number
}

// One entry per page type, so size is bounded by the registry
const globalForView = globalThis as unknown as {
  __nexusView?: Map<ViewKey, ViewEntry>
}

function getStore(): Map<ViewKey, ViewEntry> {
  if (!globalForView.__nexusView) {
    globalForView.__nexusView = new Map()
  }
  return globalForView.__nexusView
}

export function readView<T>(key: ViewKey, load: () => Promise<T>): Promise<T> {
  const store = getStore()
  const entry = store.get(key)
  if (entry && entry.expiresAt > Date.now()) {
    return entry.value as Promise<T>
  }

  const value = load()
  store.set(key, { value, expiresAt: Date.now() + TTL_MS })
  // A failed load must not be served for the rest of the TTL
  value.catch(() => {
    if (store.get(key)?.value === value) store.delete(key)
  })
  return value
}

export function clearView(): void {
  getStore().clear()
}
