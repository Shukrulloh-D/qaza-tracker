import {
  CalculationMethod,
  Coordinates,
  HighLatitudeRule,
  Madhab,
  PrayerTimes,
  Qibla,
  SunnahTimes,
} from 'adhan'

import type { MethodId, Place, PrayerKey } from '@/store/settings'

export const PRAYERS: PrayerKey[] = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha']

export type PrayerConfig = {
  place: Place
  method: MethodId
  madhab: 'hanafi' | 'shafi'
  offsets: Record<PrayerKey, number>
}

export type DayTimes = Record<PrayerKey, Date> & { middleOfNight: Date; lastThird: Date }

/** Какое сегодня число в этом часовом поясе (телефон может быть в другом). */
export function todayIn(tz: string, now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  }).formatToParts(now)
  const get = (type: string) => Number(parts.find((p) => p.type === type)!.value)
  return new Date(get('year'), get('month') - 1, get('day'))
}

export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)

/**
 * Время намазов на день. adhan считает положение солнца по координатам,
 * интернет не нужен. date — календарный день, важны только год, месяц и число.
 */
export function getDayTimes(date: Date, cfg: PrayerConfig): DayTimes {
  const coords = new Coordinates(cfg.place.lat, cfg.place.lng)
  const params = CalculationMethod[cfg.method]()
  params.madhab = cfg.madhab === 'hanafi' ? Madhab.Hanafi : Madhab.Shafi
  // На севере летом ночь слишком короткая для углов, тогда берётся доля ночи.
  params.highLatitudeRule = HighLatitudeRule.recommended(coords)
  params.adjustments = { ...cfg.offsets }
  const t = new PrayerTimes(coords, date, params)
  const s = new SunnahTimes(t)
  return {
    fajr: t.fajr,
    sunrise: t.sunrise,
    dhuhr: t.dhuhr,
    asr: t.asr,
    maghrib: t.maghrib,
    isha: t.isha,
    middleOfNight: s.middleOfTheNight,
    lastThird: s.lastThirdOfTheNight,
  }
}

/** Ближайшее событие: следующий намаз (или восход). После хуфтана это бомдод завтрашнего дня. */
export function getNext(now: Date, cfg: PrayerConfig): { key: PrayerKey; at: Date } {
  const today = todayIn(cfg.place.tz, now)
  // Начинаем со вчера: на севере хуфтан может перейти за полночь.
  for (const shift of [-1, 0, 1]) {
    const times = getDayTimes(addDays(today, shift), cfg)
    const key = PRAYERS.find((p) => times[p] > now)
    if (key) return { key, at: times[key] }
  }
  throw new Error('Не удалось найти следующий намаз')
}

export const formatTime = (d: Date, tz: string) =>
  Number.isNaN(d.getTime())
    ? '—'
    : new Intl.DateTimeFormat('ru-RU', { timeZone: tz, hour: '2-digit', minute: '2-digit' }).format(d)

/** Сколько осталось: «2:05:09». */
export function formatLeft(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000))
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${Math.floor(s / 3600)}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`
}

/** Координаты Каабы. */
export const KAABA = { lat: 21.4225, lng: 39.8262 }

/** Направление на Каабу в градусах от истинного севера по часовой стрелке. */
export const getQibla = (lat: number, lng: number) => Qibla(new Coordinates(lat, lng))

/** Расстояние до Каабы в км по дуге большого круга. */
export function distanceToKaaba(lat: number, lng: number) {
  const rad = (d: number) => (d * Math.PI) / 180
  const h =
    Math.sin(rad(KAABA.lat - lat) / 2) ** 2 +
    Math.cos(rad(lat)) * Math.cos(rad(KAABA.lat)) * Math.sin(rad(KAABA.lng - lng) / 2) ** 2
  return Math.round(2 * 6371 * Math.asin(Math.sqrt(h)))
}
