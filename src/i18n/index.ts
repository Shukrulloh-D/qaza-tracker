import { useSettings, type Lang } from '@/store/settings'

import { en } from './en'
import { ru, type Dict } from './ru'
import { tg } from './tg'

export const DICTS: Record<Lang, Dict> = { ru, tg, en }
export const LANG_NAMES: Record<Lang, string> = { ru: 'Русский', tg: 'Тоҷикӣ', en: 'English' }

/** Тексты на выбранном языке: const t = useT(); t.nav.home */
export const useT = () => DICTS[useSettings((s) => s.lang)]

/** Подставляет значения: fill('через {n} дн.', { n: 5 }) */
export const fill = (s: string, values: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (_, k: string) => String(values[k] ?? ''))

// Названия месяцев храним сами: не каждый браузер знает таджикский и месяцы хиджры.
const MONTHS: Record<Lang, string[]> = {
  ru: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'],
  tg: ['январ', 'феврал', 'март', 'апрел', 'май', 'июн', 'июл', 'август', 'сентябр', 'октябр', 'ноябр', 'декабр'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
}
const WEEKDAYS: Record<Lang, string[]> = {
  ru: ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'],
  tg: ['якшанбе', 'душанбе', 'сешанбе', 'чоршанбе', 'панҷшанбе', 'ҷумъа', 'шанбе'],
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
}
export const HIJRI_MONTHS: Record<Lang, string[]> = {
  ru: ['мухаррам', 'сафар', 'раби аль-авваль', 'раби ас-сани', 'джумада аль-уля', 'джумада ас-сания', 'раджаб', 'шаабан', 'рамадан', 'шавваль', 'зуль-каада', 'зуль-хиджа'],
  tg: ['муҳаррам', 'сафар', 'рабиулаввал', 'рабиуссонӣ', 'ҷумодилаввал', 'ҷумодиссонӣ', 'раҷаб', 'шаъбон', 'рамазон', 'шаввол', 'зулқаъда', 'зулҳиҷҷа'],
  en: ['Muharram', 'Safar', 'Rabi al-Awwal', 'Rabi al-Thani', 'Jumada al-Ula', 'Jumada al-Akhirah', 'Rajab', 'Shaban', 'Ramadan', 'Shawwal', 'Dhul-Qadah', 'Dhul-Hijjah'],
}

export const formatDate = (d: Date, lang: Lang, withYear = false) =>
  `${d.getDate()} ${MONTHS[lang][d.getMonth()]}${withYear ? ` ${d.getFullYear()}` : ''}`
export const formatWeekday = (d: Date, lang: Lang) => WEEKDAYS[lang][d.getDay()]
export const formatHijri = (h: { y: number; m: number; d: number }, lang: Lang) =>
  `${h.d} ${HIJRI_MONTHS[lang][h.m - 1]} ${h.y}`
