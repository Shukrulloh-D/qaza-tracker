import { create } from 'zustand'
import { persist } from 'zustand/middleware'

type TasbihState = {
  count: number
  target: number
  /** Всего нажатий за всё время. */
  total: number
  tap: () => void
  reset: () => void
  setTarget: (n: number) => void
}

export const useTasbih = create<TasbihState>()(
  persist(
    (set) => ({
      count: 0,
      target: 33,
      total: 0,
      tap: () => set((s) => ({ count: s.count + 1, total: s.total + 1 })),
      reset: () => set({ count: 0 }),
      setTarget: (target) => set({ target, count: 0 }),
    }),
    { name: 'qaza-tasbih', version: 1 },
  ),
)
