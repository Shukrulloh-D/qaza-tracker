// Скачивает религиозные тексты из первоисточников в public/data. Текст не меняется.
//   Коран, арабский и таджикский: QuranEnc.com
//   Коран, русский (Кулиев) и английский (Saheeh International): Tanzil.net
//   Хадисы с пояснениями: HadeethEnc.com
// Запуск: npm run data   (раз в несколько месяцев, чтобы взять исправления издателей)
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'

const surahs = JSON.parse(readFileSync(new URL('../src/data/surahs.json', import.meta.url), 'utf8'))
const out = new URL('../public/data/', import.meta.url)
const HADITH_LANGS = ['ru', 'tg', 'en']
const TAJIK = 'tajik_arifi'

async function get(url) {
  for (let i = 1; ; i++) {
    try {
      const r = await fetch(url)
      if (!r.ok) throw new Error(String(r.status))
      return await r.text()
    } catch (e) {
      if (i === 5 || /^4\d\d$/.test(e.message)) throw new Error(`${url}: ${e.message}`)
      await new Promise((ok) => setTimeout(ok, 1500 * i))
    }
  }
}
const getJson = async (url) => JSON.parse(await get(url))

/** Обрабатывает список по 6 запросов сразу, чтобы не нагружать чужие серверы. */
async function pool(items, fn) {
  const result = Array.from({ length: items.length })
  let next = 0
  const worker = async () => {
    while (next < items.length) {
      const i = next++
      result[i] = await fn(items[i])
    }
  }
  await Promise.all(Array.from({ length: 6 }, worker))
  return result
}

function save(path, data) {
  const url = new URL(path, out)
  mkdirSync(new URL('.', url), { recursive: true })
  writeFileSync(url, JSON.stringify(data))
}

// ---------- Коран ----------
await pool(surahs, async ({ n, ayahs }) => {
  const { result } = await getJson(`https://quranenc.com/api/v1/translation/sura/${TAJIK}/${n}`)
  if (result.length !== ayahs || result.some((v, i) => Number(v.aya) !== i + 1)) throw new Error(`Сура ${n}: аяты не сошлись`)
  save(`quran/ar/${n}.json`, result.map((v) => v.arabic_text.trim()))
  // Сноска издателя идёт следом за аятом с новой строки.
  save(`quran/tg/${n}.json`, result.map((v) => [v.translation, v.footnotes].map((s) => s.trim()).filter(Boolean).join('\n')))
})

for (const [lang, id] of [['ru', 'ru.kuliev'], ['en', 'en.sahih']]) {
  // Формат строки: «2|255|текст»
  const verses = (await get(`https://tanzil.net/trans/${id}`)).split('\n').map((l) => /^(\d+)\|(\d+)\|(.+)$/.exec(l.trim())).filter(Boolean)
  for (const { n, ayahs } of surahs) {
    const list = verses.filter((v) => Number(v[1]) === n)
    if (list.length !== ayahs || list.some((v, i) => Number(v[2]) !== i + 1)) throw new Error(`${id} ${n}: аяты не сошлись`)
    save(`quran/${lang}/${n}.json`, list.map((v) => v[3]))
  }
}

// ---------- Хадисы: те, у которых есть таджикский перевод ----------
const API = 'https://hadeethenc.com/api/v1'
const titles = Object.fromEntries(
  await Promise.all(
    HADITH_LANGS.map(async (l) => [l, Object.fromEntries((await getJson(`${API}/categories/roots/?language=${l}`)).map((c) => [c.id, c.title]))]),
  ),
)
const categories = []
for (const id of Object.keys(titles.tg)) {
  const ids = []
  for (let page = 1, last = 1; page <= last; page++) {
    const r = await getJson(`${API}/hadeeths/list/?language=tg&category_id=${id}&page=${page}&per_page=200`)
    last = Number(r.meta.last_page)
    ids.push(...r.data.map((h) => h.id))
  }
  categories.push({ id, ids: [...new Set(ids)] })
}

const allIds = [...new Set(categories.flatMap((c) => c.ids))]
const texts = {}
for (const lang of HADITH_LANGS) {
  const list = await pool(allIds, (id) =>
    get(`${API}/hadeeths/one/?language=${lang}&id=${id}`).then(JSON.parse, (e) => {
      // Перевода на этот язык может не быть, тогда приложение покажет другой.
      if (/: 4\d\d$/.test(e.message)) return null
      throw e
    }),
  )
  texts[lang] = new Map(list.filter((h) => h?.hadeeth).map((h) => [h.id, h]))
  console.log(`Хадисы ${lang}: ${texts[lang].size}`)
}

rmSync(new URL('hadith/', out), { recursive: true, force: true })
const clean = (s) => (s ?? '').replace(/\r/g, '').trim()
/** Степень и сборник: если издатель оставил их по-арабски, берём его же русский или английский вариант. */
const readable = (id, lang, field) => {
  const options = [lang, 'ru', 'en'].map((l) => clean(texts[l].get(id)?.[field])).filter(Boolean)
  return options.find((s) => !/[\u0621-\u064A]/.test(s)) ?? options[0]
}
for (const { id, ids } of categories) {
  save(`hadith/ar/${id}.json`, ids.map((h) => ({ id: h, text: clean(texts.tg.get(h).hadeeth_ar) })))
  for (const lang of HADITH_LANGS)
    save(
      `hadith/${lang}/${id}.json`,
      Object.fromEntries(
        ids.filter((h) => texts[lang].has(h)).map((h) => {
          const x = texts[lang].get(h)
          return [h, { text: clean(x.hadeeth), grade: readable(h, lang, 'grade'), ref: readable(h, lang, 'attribution'), explanation: clean(x.explanation) }]
        }),
      ),
    )
}
writeFileSync(
  new URL('../src/data/hadith-categories.json', import.meta.url),
  `${JSON.stringify(categories.map((c) => ({ id: c.id, count: c.ids.length, ...Object.fromEntries(HADITH_LANGS.map((l) => [l, titles[l][c.id]])) })), null, 2)}\n`,
)

const { translations } = await getJson('https://quranenc.com/api/v1/translations/list')
console.log(`${TAJIK}: версия ${translations.find((t) => t.key === TAJIK).version}. Впишите её в src/data/translations.ts`)
