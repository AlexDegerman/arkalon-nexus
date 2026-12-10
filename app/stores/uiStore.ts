import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { NotationMode } from '@/lib/format'

interface UiState {
  notation: NotationMode
  setNotation: (notation: NotationMode) => void
}

export const useUiStore = create<UiState>()(
  persist(
    (set) => ({
      notation: 'suffix',
      setNotation: (notation) => set({ notation })
    }),
    {
      name: 'arkalon_nexus_ui',
      skipHydration: true
    }
  )
)
