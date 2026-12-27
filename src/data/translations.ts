import type { Lang } from '@/store/settings'

/** Издание перевода: кто перевёл, откуда взят текст, версия. null = проверенного текста пока нет. */
export type Edition = { author: string; source: string; url: string; version?: string }

export const AVAILABLE: Record<Lang, Edition | null> = {
  ru: { author: 'Эльмир Кулиев', source: 'Tanzil.net', url: 'https://tanzil.net/trans/ru.kuliev' },
  en: { author: 'Saheeh International', source: 'Tanzil.net', url: 'https://tanzil.net/trans/en.sahih' },
  tg: null,
}

export const HADITH_SOURCE: Edition = {
  author: '40 хадисов имама ан-Навави',
  source: 'Sunnah.com',
  url: 'https://sunnah.com/nawawi40',
}
