import type { Lang } from '@/store/settings'

/** Издание: кто перевёл, откуда взят текст, версия издателя. */
export type Edition = { author: string; source: string; url: string; version: string }

export const EDITIONS: Record<Lang, Edition> = {
  ru: { author: 'Эльмир Кулиев', source: 'Tanzil.net', url: 'https://tanzil.net/trans/ru.kuliev', version: '29.05.2011' },
  en: { author: 'Saheeh International', source: 'Tanzil.net', url: 'https://tanzil.net/trans/en.sahih', version: '27.12.2026' },
  tg: { author: 'Rowwad Translation Center', source: 'QuranEnc.com', url: 'https://quranenc.com/tg/browse/tajik_arifi', version: '1.0.2' },
}

export const HADITH_SOURCE: Edition = {
  author: 'Encyclopedia of Translated Prophetic Hadiths',
  source: 'HadeethEnc.com',
  url: 'https://hadeethenc.com',
  version: '27.12.2026',
}
