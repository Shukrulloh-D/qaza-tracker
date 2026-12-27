import { useDeferredValue, useEffect, useState } from 'react'
import { BookmarkIcon, SearchIcon } from 'lucide-react'
import { Link } from 'react-router'

import { PageHeader } from '@/components/PageHeader'
import { TranslationPicker } from '@/components/TranslationPicker'
import { SurahNumber } from '@/components/SurahNumber'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useT } from '@/i18n'
import { JUZ, loadSurah, normalize, surahName, SURAHS, type Surah } from '@/lib/quran'
import { useReader } from '@/store/reader'
import { useSettings } from '@/store/settings'

type Tab = 'surahs' | 'juz' | 'bookmarks'

export default function QuranPage() {
  const t = useT()
  const lang = useSettings((s) => s.lang)
  const last = useReader((s) => s.last)
  const [tab, setTab] = useState<Tab>('surahs')
  const [query, setQuery] = useState('')

  return (
    <>
      <PageHeader title={t.quran.title} />
      {last && (
        <Link to={`/quran/${last.s}?a=${last.a}`} className="bg-primary text-primary-foreground mb-4 block rounded-xl p-4">
          <span className="block text-sm opacity-85">{t.home.continueReading}</span>
          <span className="font-semibold">{surahName(last.s, lang)}, {last.s}:{last.a}</span>
        </Link>
      )}

      <div className="bg-card mb-4 rounded-xl border p-3">
        <TranslationPicker />
      </div>

      <div className="relative mb-3">
        <SearchIcon className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
        <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.quran.searchPlaceholder} aria-label={t.search} className="h-11 pl-9" />
      </div>

      {query.trim() ? (
        <SearchResults query={query.trim()} />
      ) : (
        <>
          <div className="mb-4 flex gap-2">
            {(['surahs', 'juz', 'bookmarks'] as const).map((x) => (
              <Button key={x} variant={tab === x ? 'default' : 'secondary'} onClick={() => setTab(x)} aria-pressed={tab === x}>{t.quran[x]}</Button>
            ))}
          </div>
          {tab === 'surahs' && <SurahGrid surahs={SURAHS} />}
          {tab === 'juz' && (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {JUZ.map(([s, a], i) => (
                <Link key={i} to={`/quran/${s}?a=${a}`} className="bg-card hover:bg-accent flex items-center gap-3 rounded-xl border p-3 transition-colors">
                  <SurahNumber n={i + 1} />
                  <span>
                    <span className="block font-semibold">{t.quran.juzN} {i + 1}</span>
                    <span className="text-muted-foreground text-sm">{surahName(s, lang)}, {s}:{a}</span>
                  </span>
                </Link>
              ))}
            </div>
          )}
          {tab === 'bookmarks' && <Bookmarks />}
        </>
      )}
    </>
  )
}

function SurahGrid({ surahs }: { surahs: Surah[] }) {
  const t = useT()
  const lang = useSettings((s) => s.lang)
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {surahs.map((s) => (
        <Link key={s.n} to={`/quran/${s.n}`} className="bg-card hover:bg-accent flex items-center gap-3 rounded-xl border p-3 transition-colors">
          <SurahNumber n={s.n} />
          <span className="min-w-0 flex-1">
            <span className="block truncate font-semibold">{s[lang][0]}</span>
            <span className="text-muted-foreground block truncate text-sm">{s[lang][1]}, {s.ayahs} {t.ayahs}</span>
          </span>
          <span lang="ar" className="arabic text-xl">{s.ar}</span>
        </Link>
      ))}
    </div>
  )
}

function Bookmarks() {
  const t = useT()
  const lang = useSettings((s) => s.lang)
  const bookmarks = useReader((s) => s.bookmarks)
  if (bookmarks.length === 0) return <p className="text-muted-foreground py-8 text-center">{t.quran.noBookmarks}</p>
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {bookmarks.map((b) => (
        <Link key={`${b.s}:${b.a}`} to={`/quran/${b.s}?a=${b.a}`} className="bg-card hover:bg-accent flex items-center gap-3 rounded-xl border p-4 transition-colors">
          <BookmarkIcon className="text-gold size-5 fill-current" />
          <span className="font-semibold">{surahName(b.s, lang)}, {b.s}:{b.a}</span>
        </Link>
      ))}
    </div>
  )
}

/** «2:255» ведёт к аяту, номер или название — к суре, слово из 3+ букв ищется ещё и в переводе. */
function SearchResults({ query }: { query: string }) {
  const t = useT()
  const lang = useSettings((s) => s.lang)
  const ref = /^(\d{1,3})\s*[:.\s]\s*(\d{1,3})$/.exec(query)
  if (ref) {
    const surah = SURAHS[Number(ref[1]) - 1]
    const a = Number(ref[2])
    if (!surah || a < 1 || a > surah.ayahs) return <p className="text-muted-foreground py-8 text-center">{t.nothing}</p>
    return (
      <Link to={`/quran/${surah.n}?a=${a}`} className="bg-card hover:bg-accent block rounded-xl border p-4 font-semibold">
        {surah[lang][0]}, {surah.n}:{a}
      </Link>
    )
  }
  const q = normalize(query)
  const surahs = SURAHS.filter((s) => String(s.n) === query || [...s.ru, ...s.tg, ...s.en, s.ar].some((name) => normalize(name).includes(q)))
  return (
    <>
      <SurahGrid surahs={surahs} />
      {q.length >= 3 ? <TextSearch query={q} /> : <p className="text-muted-foreground py-6 text-center text-sm">{t.quran.textSearchHint}</p>}
    </>
  )
}

function TextSearch({ query }: { query: string }) {
  const t = useT()
  const lang = useSettings((s) => s.lang)
  const deferred = useDeferredValue(query)
  const [all, setAll] = useState<{ lang: string; surahs: string[][] } | null>(null)
  const [error, setError] = useState(false)

  // Поиск по всему переводу требует все 114 файлов; они кэшируются, второй раз не качаются.
  useEffect(() => {
    let alive = true
    Promise.all(SURAHS.map((s) => loadSurah(s.n, lang)))
      .then((surahs) => alive && setAll({ lang: lang, surahs }))
      .catch(() => alive && setError(true))
    return () => {
      alive = false
    }
  }, [lang])

  if (error) return <p className="py-6 text-center">{t.loadError}</p>
  if (all?.lang !== lang) return <p className="text-muted-foreground py-6 text-center">{t.loading}</p>

  const hits = all.surahs.flatMap((verses, i) =>
    verses.flatMap((text, j) => (normalize(text).includes(deferred) ? [{ s: i + 1, a: j + 1, text }] : [])),
  )
  return (
    <section className="mt-6">
      <h2 className="mb-3 font-semibold">{t.quran.translation}. {t.quran.found}: {hits.length}</h2>
      <div className="grid gap-3">
        {hits.slice(0, 100).map((h) => (
          <Link key={`${h.s}:${h.a}`} to={`/quran/${h.s}?a=${h.a}`} className="bg-card hover:bg-accent block rounded-xl border p-4">
            <span className="text-primary text-sm font-medium">{surahName(h.s, lang)}, {h.s}:{h.a}</span>
            <span className="mt-1 block whitespace-pre-line">{h.text}</span>
          </Link>
        ))}
      </div>
    </section>
  )
}
