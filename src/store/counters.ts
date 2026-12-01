import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

/** Один блок: например «Бомдод — осталось 150». */
export type Counter = {
  id: string
  name: string
  /** Сколько намазов осталось восполнить. Никогда не меньше 0. */
  count: number
  createdAt: number
}

type CountersState = {
  counters: Counter[]
  add: (name: string, count: number) => void
  rename: (id: string, name: string) => void
  remove: (id: string) => void
  /** Прибавить или отнять: +1, −1, +10, −10. */
  change: (id: string, delta: number) => void
  /** Записать число напрямую (ввод с клавиатуры). */
  setCount: (id: string, count: number) => void
}

/** Приводит любое число к целому ≥ 0, чтобы в хранилище не попал мусор. */
export const clampCount = (n: number) =>
  Number.isFinite(n) ? Math.max(0, Math.round(n)) : 0

/**
 * crypto.randomUUID работает только по https или на localhost.
 * Запасной вариант нужен, если открыть dev-сервер с телефона по http://192.168…
 */
const newId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`

const updateCounter = (
  counters: Counter[],
  id: string,
  patch: (c: Counter) => Partial<Counter>,
) => counters.map((c) => (c.id === id ? { ...c, ...patch(c) } : c))

export const useCounters = create<CountersState>()(
  // persist сам сохраняет состояние в localStorage при каждом изменении
  // и восстанавливает его при загрузке страницы.
  persist(
    (set) => ({
      counters: [],

      add: (name, count) =>
        set((s) => ({
          counters: [
            ...s.counters,
            {
              id: newId(),
              name: name.trim(),
              count: clampCount(count),
              createdAt: Date.now(),
            },
          ],
        })),

      rename: (id, name) =>
        set((s) => ({ counters: updateCounter(s.counters, id, () => ({ name: name.trim() })) })),

      remove: (id) => set((s) => ({ counters: s.counters.filter((c) => c.id !== id) })),

      change: (id, delta) =>
        set((s) => ({
          counters: updateCounter(s.counters, id, (c) => ({ count: clampCount(c.count + delta) })),
        })),

      setCount: (id, count) =>
        set((s) => ({
          counters: updateCounter(s.counters, id, () => ({ count: clampCount(count) })),
        })),
    }),
    {
      name: 'qaza-tracker', // ключ в localStorage
      storage: createJSONStorage(() => localStorage),
      // Сохраняем только данные, без функций.
      partialize: (s) => ({ counters: s.counters }),
      // Если формат данных когда-нибудь поменяется, поднимаем version
      // и пишем migrate(), чтобы старые сохранения не потерялись.
      version: 1,
    },
  ),
)
