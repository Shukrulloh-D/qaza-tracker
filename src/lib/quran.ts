import { useEffect, useState } from 'react'

import juz from '@/data/juz.json'
import surahs from '@/data/surahs.json'
import type { Lang } from '@/store/settings'

export type Surah = (typeof surahs)[number]
export const SURAHS: Surah[] = surahs
export const JUZ = juz as [number, number][]

export type TextLang = 'ar' | Lang


export const surahName = (n: number, lang: Lang) => SURAHS[n - 1][lang][0]

const cache = new Map<string, Promise<string[]>>()

/** Аяты суры на нужном языке. Один файл на суру, чтобы не грузить весь Коран сразу. */
export function loadSurah(n: number, lang: TextLang): Promise<string[]> {
  const url = `/data/quran/${lang}/${n}.json`
  let p = cache.get(url)
  if (!p) {
    p = fetch(url).then((r) => {
      if (!r.ok) throw new Error(`${url}: ${r.status}`)
      return r.json()
    })
    // Ошибку сети не запоминаем, чтобы можно было попробовать ещё раз.
    p.catch(() => cache.delete(url))
    cache.set(url, p)
  }
  return p
}

type Loaded = { n: number; langs: TextLang[]; data: string[][] | null; error: boolean }

/** Загружает сразу несколько языков одной суры: useSurah(1, ['ar', 'ru']). */
export function useSurah(n: number, langs: TextLang[]) {
  const key = `${n}:${langs.join()}`
  const [attempt, setAttempt] = useState(0)
  const [state, setState] = useState<Loaded>({ n, langs, data: null, error: false })

  useEffect(() => {
    let alive = true
    const [num, list] = key.split(':')
    const from = { n: Number(num), langs: list.split(',') as TextLang[] }
    Promise.all(from.langs.map((l) => loadSurah(from.n, l)))
      .then((data) => alive && setState({ ...from, data, error: false }))
      .catch(() => alive && setState({ ...from, data: null, error: true }))
    return () => {
      alive = false
    }
  }, [key, attempt])

  // Другую суру не показываем, пока она грузится. А при смене перевода прежний текст остаётся
  // на экране, чтобы страница не прыгала; поэтому вместе с текстом отдаём и его языки.
  const current = state.n === n ? state : { langs, data: null, error: false }
  return { ...current, retry: () => setAttempt((a) => a + 1) }
}

/**
 * Текст комплекса короля Фахда кодирует «открытый» танвин знаками U+0657, U+065E, U+0656.
 * Шрифт Amiri Quran ждёт для них стандартные U+08F0–U+08F2. Это замена кода знака
 * только для отрисовки: сам текст в данных и при копировании не меняется.
 */
export const forFont = (text: string) =>
  text.replace(/\u0657/g, '\u08F0').replace(/\u065E/g, '\u08F1').replace(/\u0656/g, '\u08F2')

/** 255 → ٢٥٥ */
export const arabicDigits = (n: number) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)])

/** Для поиска: без регистра, диакритики и знаков вроде ‘ ’ -. */
export const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u0305\u0307-\u036f]/g, '')
    .normalize('NFC')
    .replace(/ё/g, 'е')
    .replace(/[‘’ʿʾ'`\-–—]/g, '')

const AUDIO = 'https://everyayah.com/data/Alafasy_128kbps'
/** Чтец Мишари Рашид аль-Афаси, один файл на аят: 001001.mp3. */
export const audioUrl = (s: number, a: number) =>
  `${AUDIO}/${String(s).padStart(3, '0')}${String(a).padStart(3, '0')}.mp3`
