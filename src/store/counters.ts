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

/** Сколько каза восполнено по дням: { '2026-12-10': 7, ... } */
export type DoneLog = Record<string, number>

type CountersState = {
  counters: Counter[]
  /** Цель: сколько каза в день за каждый намаз (1, 2, 100 — любое). */
  perDay: number
  log: DoneLog
  add: (name: string, count: number) => void
  rename: (id: string, name: string) => void
  remove: (id: string) => void
  /** Прибавить или отнять: +1, −1, +10, −10. */
  change: (id: string, delta: number) => void
  /** Записать число напрямую (ввод с клавиатуры). */
  setCount: (id: string, count: number) => void
  setPerDay: (n: number) => void
}

/** Приводит любое число к целому ≥ 0, чтобы в хранилище не попал мусор. */
export const clampCount = (n: number) =>
  Number.isFinite(n) ? Math.max(0, Math.round(n)) : 0

export const MAX_PER_DAY = 1000

/** Цель в день: целое от 1 до MAX_PER_DAY. */
export const clampPerDay = (n: number) =>
  Number.isFinite(n) ? Math.min(MAX_PER_DAY, Math.max(1, Math.round(n))) : 1

/** Ключ дня по местному времени: '2026-12-10'. toISOString() не подходит — он в UTC. */
export const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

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

/** Раньше цель хранилась отдельно — подхватываем её, чтобы не сбросилась. */
const OLD_GOAL_KEY = 'qaza-daily-goal'
const initialPerDay = () => clampPerDay(Number(localStorage.getItem(OLD_GOAL_KEY)) || 1)

export const useCounters = create<CountersState>()(
  // persist сам сохраняет состояние в localStorage при каждом изменении
  // и восстанавливает его при загрузке страницы.
  persist(
    (set) => ({
      counters: [],
      perDay: initialPerDay(),
      log: {},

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
        set((s) => {
          const counter = s.counters.find((c) => c.id === id)
          if (!counter) return s
          const next = clampCount(counter.count + delta)
          // В журнал пишем только реально восполненные (−1 / −10).
          // Если осталось 3, а нажали −10, засчитается 3, а не 10.
          const done = Math.max(0, counter.count - next)
          const today = dayKey()
          return {
            counters: updateCounter(s.counters, id, () => ({ count: next })),
            log: done > 0 ? { ...s.log, [today]: (s.log[today] ?? 0) + done } : s.log,
          }
        }),

      // Ручной ввод — это исправление числа, в журнал его не пишем.
      setCount: (id, count) =>
        set((s) => ({
          counters: updateCounter(s.counters, id, () => ({ count: clampCount(count) })),
        })),

      setPerDay: (n) => set({ perDay: clampPerDay(n) }),
    }),
    {
      name: 'qaza-tracker', // ключ в localStorage
      storage: createJSONStorage(() => localStorage),
      // Сохраняем только данные, без функций.
      partialize: (s) => ({ counters: s.counters, perDay: s.perDay, log: s.log }),
      // Старые сохранения без perDay/log не ломаются: persist сливает их
      // с начальным состоянием, недостающие поля берутся оттуда.
      // Если формат данных когда-нибудь поменяется, поднимаем version
      // и пишем migrate(), чтобы старые сохранения не потерялись.
      version: 1,
    },
  ),
)
