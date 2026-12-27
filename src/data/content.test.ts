/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { getSurahMeta } from 'quran-meta/hafs'
import { describe, expect, it } from 'vitest'

import { en } from '@/i18n/en'
import { ru } from '@/i18n/ru'
import { tg } from '@/i18n/tg'

import juz from './juz.json'
import meanings from './name-meanings.json'
import names from './names.json'
import { DUAS, STORIES } from './passages'
import surahs from './surahs.json'
import categories from './hadith-categories.json'
import { EDITIONS } from './translations'

const read = (lang: string, n: number): string[] => JSON.parse(readFileSync(`public/data/quran/${lang}/${n}.json`, 'utf8'))
const ar = surahs.map((s) => read('ar', s.n))

/** Убирает огласовки и сводит варианты алифа к одному, чтобы сравнивать слова. */
const bare = (s: string) => s.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '').replace(/[ٱأإآ]/g, 'ا')

describe('Коран', () => {
  it('114 сур и 6236 аятов, как в независимом справочнике quran-meta', () => {
    expect(surahs).toHaveLength(114)
    expect(ar.flat()).toHaveLength(6236)
    surahs.forEach((s) => expect(s.ayahs, `сура ${s.n}`).toBe(getSurahMeta(s.n as 1).ayahCount))
  })

  it.each(Object.keys(EDITIONS))('%s: у каждого аята есть перевод', (lang) => {
    surahs.forEach((s, i) => {
      const verses = read(lang, s.n)
      expect(verses, `сура ${s.n}`).toHaveLength(ar[i].length)
      verses.forEach((v, j) => {
        expect(v.trim().length, `${s.n}:${j + 1}`).toBeGreaterThan(0)
        expect(v, `${s.n}:${j + 1}`).not.toMatch(/<[a-z/]|&[a-z]+;|\uFFFD/i)
      })
    })
  })

  it('начало известных сур на месте', () => {
    expect(bare(ar[0][0])).toBe('بسم الله الرحمن الرحيم')
    expect(bare(ar[111][0])).toBe('قل هو الله احد')
    expect(bare(ar[1][254])).toContain('الحي القيوم')
    // Басмала показывается отдельно, поэтому в первых аятах других сур её быть не должно.
    ar.slice(1).forEach((s) => expect(bare(s[0]).startsWith('بسم الله')).toBe(false))
  })

  it('30 джузов по возрастанию', () => {
    expect(juz).toHaveLength(30)
    const ids = juz.map(([s, a]) => s * 1000 + a)
    expect(ids).toEqual([...ids].sort((x, y) => x - y))
  })
})

describe('99 имён', () => {
  it('ровно 99, у каждого есть все поля', () => {
    expect(names).toHaveLength(99)
    names.forEach((n) => expect([n.ar, n.en, n.enName, n.ru, n.tg].every(Boolean), n.ru).toBe(true))
  })
  it('у каждого имени есть перевод и пояснение на русском и таджикском', () => {
    expect(meanings).toHaveLength(99)
    meanings.forEach((m, i) => expect([m.ru.short, m.ru.text, m.tg.short, m.tg.text].every(Boolean), names[i].ru).toBe(true))
  })
  it('перевод имени с пометкой «по аяту» есть в переводе этого аята', () => {
    meanings.forEach((m, i) => {
      for (const lang of ['ru', 'tg'] as const) {
        if (!m[lang].ayah) continue
        const [s, a] = names[i].ref!
        const verse = read(lang, s)[a - 1].toLowerCase()
        // Сравниваем основы слов: в аяте имя может стоять в другом падеже.
        for (const w of m[lang].short.toLowerCase().split(' ').filter((x) => x.length > 2)) {
          expect(verse, `${names[i][lang]}: ${w}`).toContain(w.length > 4 ? w.slice(0, Math.max(4, w.length - 3)) : w)
        }
      }
    })
  })
  it('слово действительно есть в указанном аяте', () => {
    names.forEach((n) => {
      if ('ref' in n && n.ref) expect(bare(ar[n.ref[0] - 1][n.ref[1] - 1]).replace(/ا?ى/g, 'ى'), n.ru).toContain(n.word)
    })
  })
})

describe('Дуа и истории', () => {
  it('все отрывки существуют', () => {
    for (const [s, from, to] of [...DUAS.map((d) => d.ref), ...STORIES.flatMap((x) => x.refs)]) {
      expect(from).toBeLessThanOrEqual(to)
      expect(ar[s - 1][to - 1], `${s}:${to}`).toBeTruthy()
    }
  })
  it('в каждой дуа есть обращение или упование', () => {
    DUAS.forEach(({ id, ref: [s, from, to] }) => {
      const text = bare(ar[s - 1].slice(from - 1, to).join(' '))
      expect(text, id).toMatch(/رب|اللهم|حسبي الله|لا اله الا انت/)
    })
  })
  it('имя из истории встречается в каждом её отрывке', () => {
    STORIES.forEach(({ id, word, refs }) =>
      refs.forEach(([s, from, to]) =>
        expect(bare(ar[s - 1].slice(from - 1, to).join(' ')), `${id} ${s}:${from}-${to}`).toMatch(new RegExp(word)),
      ),
    )
  })
  it('у всех есть названия на трёх языках', () => {
    for (const t of [ru, tg, en]) {
      expect(Object.keys(t.duas.items).sort()).toEqual(DUAS.map((d) => d.id).sort())
      expect(Object.keys(t.stories.items).sort()).toEqual(STORIES.map((s) => s.id).sort())
    }
  })
})

describe('Хадисы', () => {
  type Text = { text: string; grade: string; ref: string }
  const load = (lang: string, id: string) => JSON.parse(readFileSync(`public/data/hadith/${lang}/${id}.json`, 'utf8'))

  it.each(categories.map((c) => [c.ru, c] as const))('%s: у каждого есть арабский текст, перевод, сборник и степень', (_, c) => {
    const ar: { id: string; text: string }[] = load('ar', c.id)
    expect(ar).toHaveLength(c.count)
    for (const h of ar) expect(h.text, h.id).toMatch(/[\u0600-\u06FF]{3}/)
    const ids = new Set(ar.map((h) => h.id))
    for (const lang of ['ru', 'tg', 'en']) {
      const texts: Record<string, Text> = load(lang, c.id)
      if (lang === 'tg') expect(Object.keys(texts)).toHaveLength(c.count)
      for (const [id, x] of Object.entries(texts)) {
        expect(ids.has(id), id).toBe(true)
        expect(Boolean(x.text && x.grade && x.ref), `${lang} ${id}`).toBe(true)
        expect(x.grade + x.ref, `${lang} ${id}`).not.toMatch(/[\u0621-\u064A]/)
      }
    }
  })
})
