import { create } from 'zustand'
import { persist } from 'zustand/middleware'

import { CITIES } from '@/data/cities'

export type Lang = 'ru' | 'tg' | 'en'
export type Theme = 'system' | 'light' | 'dark'
export type PrayerKey = 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha'

/** Методы расчёта из библиотеки adhan: у каждого свои углы солнца для бомдода и хуфтана. */
export const METHODS = [
  'MuslimWorldLeague',
  'Karachi',
  'Egyptian',
  'UmmAlQura',
  'Turkey',
  'Dubai',
  'Kuwait',
  'Qatar',
  'Singapore',
  'NorthAmerica',
  'MoonsightingCommittee',
] as const
export type MethodId = (typeof METHODS)[number]

/** Место: город из списка или точка по GPS. */
export type Place = { id: string; lat: number; lng: number; tz: string }

const { id, lat, lng, tz } = CITIES[0]

const initial = {
  lang: 'ru' as Lang,
  theme: 'system' as Theme,
  place: { id, lat, lng, tz } as Place,
  method: 'MuslimWorldLeague' as MethodId,
  madhab: 'hanafi' as 'hanafi' | 'shafi',
  /** Поправки в минутах, чтобы совпасть с расписанием своей мечети. */
  offsets: { fajr: 0, sunrise: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 } as Record<PrayerKey, number>,
  /** Сдвиг хиджра-даты: начало месяца по наблюдению луны может отличаться на день. */
  hijriOffset: 0,
  arabicSize: 30,
  /** Переводы в Коране. null: тот же язык, что у приложения. [] : только арабский. */
  translations: null as Lang[] | null,
}

type Data = typeof initial
type SettingsState = Data & { set: (patch: Partial<Data>) => void }

/** Язык при первом запуске берём из браузера, если мы его поддерживаем. */
const browserLang = (): Lang => {
  const l = navigator.language.slice(0, 2)
  return l === 'tg' || l === 'en' ? l : 'ru'
}

export const useSettings = create<SettingsState>()(
  persist((set) => ({ ...initial, lang: browserLang(), set: (patch) => set(patch) }), {
    name: 'qaza-settings',
    version: 2,
    // v1 хранила галочку showTranslation. Кто её снял, видит по-прежнему только арабский.
    migrate: (old) => {
      const { showTranslation, ...rest } = old as Data & { showTranslation?: boolean }
      return (showTranslation === false ? { ...rest, translations: [] } : rest) as SettingsState
    },
  }),
)

/** Какие переводы Корана показывать: выбранные человеком или на языке приложения. */
export function useTranslations(): Lang[] {
  const lang = useSettings((s) => s.lang)
  const chosen = useSettings((s) => s.translations)
  return chosen ?? [lang]
}
