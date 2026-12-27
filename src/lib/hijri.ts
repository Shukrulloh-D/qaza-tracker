import { addDays } from './prayer'

export type HijriDate = { y: number; m: number; d: number }

const fmt = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', {
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
})

/** Дата по календарю Умм аль-Кура (он встроен в браузер). offset — поправка в днях. */
export function toHijri(date: Date, offset = 0): HijriDate {
  const parts = fmt.formatToParts(addDays(date, offset))
  const get = (type: string) => parseInt(parts.find((p) => p.type === type)!.value, 10)
  return { y: get('year'), m: get('month'), d: get('day') }
}

/** Важные даты: [месяц, день] хиджры. Только те, о которых нет разногласий. */
export const HIJRI_EVENTS = [
  { id: 'newYear', m: 1, d: 1 },
  { id: 'ashura', m: 1, d: 10 },
  { id: 'ramadan', m: 9, d: 1 },
  { id: 'fitr', m: 10, d: 1 },
  { id: 'arafah', m: 12, d: 9 },
  { id: 'adha', m: 12, d: 10 },
] as const
export type HijriEventId = (typeof HIJRI_EVENTS)[number]['id']

/** Ближайшие события начиная с дня from. */
export function upcomingEvents(from: Date, offset = 0) {
  const found: { id: HijriEventId; date: Date; hijri: HijriDate; days: number }[] = []
  for (let days = 0; days <= 360 && found.length < HIJRI_EVENTS.length; days++) {
    const date = addDays(from, days)
    const hijri = toHijri(date, offset)
    const event = HIJRI_EVENTS.find((e) => e.m === hijri.m && e.d === hijri.d)
    if (event && !found.some((f) => f.id === event.id)) found.push({ id: event.id, date, hijri, days })
  }
  return found
}
