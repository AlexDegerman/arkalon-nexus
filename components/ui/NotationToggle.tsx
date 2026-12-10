'use client'

import { useEffect } from 'react'
import { useUiStore } from '@/app/stores/uiStore'
import type { NotationMode } from '@/lib/format'

const OPTIONS: { mode: NotationMode; label: string }[] = [
  { mode: 'suffix', label: '1.2M' },
  { mode: 'scientific', label: '1.2e6' }
]

export function NotationToggle() {
  const notation = useUiStore((state) => state.notation)
  const setNotation = useUiStore((state) => state.setNotation)

  useEffect(() => {
    void useUiStore.persist.rehydrate()
  }, [])

  return (
    <div
      role="group"
      aria-label="Number notation"
      className="inline-flex rounded-md border border-border-default bg-bg-elevated p-0.5"
    >
      {OPTIONS.map((option) => {
        const active = notation === option.mode
        return (
          <button
            key={option.mode}
            type="button"
            aria-pressed={active}
            onClick={() => setNotation(option.mode)}
            className={`rounded px-2.5 py-1 font-mono text-xs transition-colors ${
              active
                ? 'bg-bg-base text-text-primary'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
