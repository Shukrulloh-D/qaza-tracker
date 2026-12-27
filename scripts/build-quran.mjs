// Собирает public/data/quran из npm-пакета quran-json (без правок текста):
//   арабский текст: QuranEnc.com (расм Усмани), русский: Эльмир Кулиев, английский: Saheeh International.
// Таджикский перевод добавляет scripts/fetch-sources.mjs прямо с QuranEnc.com.
// Запуск: npm run data:quran
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { getSurahMeta, JuzList, findSurahAyahByAyahId } from 'quran-meta/hafs'
import { surahNamesRu, surahNamesTg } from 'quran-meta/i18n'

const require = createRequire(import.meta.url)
const load = (f) => JSON.parse(readFileSync(require.resolve(`quran-json/dist/${f}.json`), 'utf8'))
const out = new URL('../public/data/quran/', import.meta.url)

const ar = load('quran')
const sources = { ar, ru: load('quran_ru'), en: load('quran_en') }

for (const [lang, surahs] of Object.entries(sources)) {
  mkdirSync(new URL(`${lang}/`, out), { recursive: true })
  for (const s of surahs) {
    // В quran-json номера аятов идут подряд; если это не так, лучше упасть, чем сдвинуть перевод.
    s.verses.forEach((v, i) => {
      if (v.id !== i + 1) throw new Error(`${lang} ${s.id}:${v.id} не по порядку`)
    })
    const verses = s.verses.map((v) => (lang === 'ar' ? v.text : v.translation))
    writeFileSync(new URL(`${lang}/${s.id}.json`, out), JSON.stringify(verses))
  }
}

const surahs = ar.map((s, i) => {
  const meta = getSurahMeta(s.id)
  if (meta.ayahCount !== s.total_verses) throw new Error(`Сура ${s.id}: число аятов не сошлось`)
  return {
    n: s.id,
    ayahs: s.total_verses,
    place: s.type === 'meccan' ? 'mecca' : 'medina',
    ar: s.name,
    en: [sources.en[i].transliteration, sources.en[i].translation],
    ru: surahNamesRu[s.id],
    tg: surahNamesTg[s.id],
  }
})
writeFileSync(new URL('../src/data/surahs.json', import.meta.url), `[\n${surahs.map((s) => JSON.stringify(s)).join(',\n')}\n]\n`)

const juz = JuzList.slice(1, 31).map((ayahId) => findSurahAyahByAyahId(ayahId))
writeFileSync(new URL('../src/data/juz.json', import.meta.url), `${JSON.stringify(juz)}\n`)
console.log('Готово: 114 сур,', surahs.reduce((n, s) => n + s.ayahs, 0), 'аятов')
