import { describe, expect, it } from 'vitest'

import { CITIES } from '@/data/cities'

import { toHijri, upcomingEvents } from './hijri'
import { distanceToKaaba, formatTime, getDayTimes, getNext, getQibla, PRAYERS, todayIn, type PrayerConfig } from './prayer'

const [dushanbe] = CITIES
const cfg: PrayerConfig = {
  place: dushanbe,
  method: 'MuslimWorldLeague',
  madhab: 'hanafi',
  offsets: { fajr: 0, sunrise: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 },
}
const minutes = (s: string) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3))

describe('время намаза', () => {
  it('Душанбе совпадает с tawkit.net на 27.12.2026 с точностью до 2 минут', () => {
    const times = getDayTimes(new Date(2026, 11, 27), cfg)
    const expected = { fajr: '06:06', sunrise: '07:42', dhuhr: '12:26', asr: '15:31', maghrib: '17:11', isha: '18:41' }
    for (const p of PRAYERS) {
      const got = formatTime(times[p], dushanbe.tz)
      expect(Math.abs(minutes(got) - minutes(expected[p])), `${p}: ${got}`).toBeLessThanOrEqual(2)
    }
  })

  it('во всех городах круглый год времена идут по порядку', () => {
    for (const place of CITIES)
      for (let m = 0; m < 12; m++) {
        const t = getDayTimes(new Date(2027, m, 21), { ...cfg, place })
        const list = PRAYERS.map((p) => t[p].getTime())
        expect(list.every(Number.isFinite), `${place.en} ${m}`).toBe(true)
        expect(list, `${place.en} ${m}`).toEqual([...list].sort((a, b) => a - b))
      }
  })

  it('после хуфтана следующий — завтрашний бомдод', () => {
    const now = new Date('2026-12-27T20:00:00+05:00')
    const next = getNext(now, cfg)
    expect(next.key).toBe('fajr')
    expect(todayIn(dushanbe.tz, next.at).getDate()).toBe(28)
  })

  it('поправка сдвигает время ровно на заданные минуты', () => {
    const day = new Date(2026, 11, 27)
    const plus = getDayTimes(day, { ...cfg, offsets: { ...cfg.offsets, asr: 7 } })
    expect(plus.asr.getTime() - getDayTimes(day, cfg).asr.getTime()).toBe(7 * 60000)
  })
})

describe('кибла и календарь', () => {
  it('кибла из Душанбе около 244°', () => {
    expect(getQibla(dushanbe.lat, dushanbe.lng)).toBeGreaterThan(243)
    expect(getQibla(dushanbe.lat, dushanbe.lng)).toBeLessThan(245)
    expect(distanceToKaaba(21.4225, 39.8262)).toBe(0)
  })
  it('Умм аль-Кура: 1 рамадана 1446 = 1 марта 2025, 1 шавваля = 30 марта', () => {
    expect(toHijri(new Date(2025, 2, 1))).toEqual({ y: 1446, m: 9, d: 1 })
    expect(toHijri(new Date(2025, 2, 30))).toEqual({ y: 1446, m: 10, d: 1 })
  })
  it('находит все 6 ближайших событий', () => {
    expect(upcomingEvents(new Date(2026, 11, 27))).toHaveLength(6)
  })
})
