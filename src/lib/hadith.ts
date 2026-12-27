import type { Lang } from '@/store/settings'

export type HadithText = { title?: string; text: string; grade?: string; ref: string; explanation?: string }
export type Hadith = { id: string; ar: string; url?: string; tr: Partial<Record<Lang, HadithText>> }

/** Текст на выбранном языке; если его нет, честно берём другой язык. */
export function pickText(h: Hadith, lang: Lang): { lang: Lang; text: HadithText } | null {
  for (const l of [lang, 'ru', 'en', 'tg'] as const) {
    const text = h.tr[l]
    if (text) return { lang: l, text }
  }
  return null
}
