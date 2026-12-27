import { AVAILABLE } from '@/data/translations'
import { useSettings, type Lang } from '@/store/settings'

/** Язык перевода Корана. Если для выбранного языка нет проверенного перевода, берём русский и говорим об этом. */
export function useTranslationLang(): { lang: Lang; fallback: boolean } {
  const lang = useSettings((s) => s.lang)
  return AVAILABLE[lang] ? { lang, fallback: false } : { lang: 'ru', fallback: true }
}
