import { useDeferredValue, useEffect, useState } from 'react'
import { ChevronRightIcon } from 'lucide-react'
import { Link, useParams } from 'react-router'

import { PageHeader } from '@/components/PageHeader'
import { Status } from '@/components/Status'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import categories from '@/data/hadith-categories.json'
import { useT } from '@/i18n'
import { loadHadith, type Hadith } from '@/lib/hadith'
import { normalize } from '@/lib/quran'
import { useSettings } from '@/store/settings'

const ALL = categories.map((c) => c.id)

/** /hadith — разделы и поиск по всем, /hadith/5 — хадисы одного раздела. */
export default function HadithPage() {
  const t = useT()
  const lang = useSettings((s) => s.lang)
  const { category } = useParams()
  const current = categories.find((c) => c.id === category)
  const [query, setQuery] = useState('')
  const q = useDeferredValue(normalize(query.trim()))

  return (
    <div className="mx-auto w-full max-w-3xl">
      <PageHeader title={current ? current[lang] : t.sections.hadith[0]} back={current ? '/hadith' : '/more'} />
      <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.hadith.searchPlaceholder} aria-label={t.search} className="mb-4 h-11" />
      {current || q.length >= 3 ? (
        // key: новый запрос или раздел начинается с первой страницы.
        <HadithList key={`${category}|${lang}|${q}`} ids={current ? [current.id] : ALL} query={q} />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {categories.map((c) => (
            <Link key={c.id} to={`/hadith/${c.id}`} className="bg-card hover:bg-accent flex items-center gap-3 rounded-xl border p-4 transition-colors">
              <span className="flex-1 font-semibold">{c[lang]}</span>
              <span className="text-muted-foreground text-sm tabular-nums">{c.count}</span>
              <ChevronRightIcon className="text-muted-foreground size-5" />
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

const PAGE = 20

function HadithList({ ids, query }: { ids: string[]; query: string }) {
  const t = useT()
  const lang = useSettings((s) => s.lang)
  const [list, setList] = useState<Hadith[] | null>(null)
  const [error, setError] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [limit, setLimit] = useState(PAGE)
  const key = ids.join()

  useEffect(() => {
    let alive = true
    loadHadith(key.split(','), lang)
      .then((data) => alive && setList(data))
      .catch(() => alive && setError(true))
    return () => {
      alive = false
    }
  }, [key, lang, attempt])

  if (!list) {
    return (
      <Status
        error={error}
        retry={() => {
          setError(false)
          setAttempt((a) => a + 1)
        }}
      />
    )
  }
  const shown = query ? list.filter((h) => normalize(`${h.text} ${h.ref}`).includes(query)) : list
  if (shown.length === 0) return <p className="text-muted-foreground py-8 text-center">{t.nothing}</p>
  return (
    <>
      <div className="grid gap-4">
        {shown.slice(0, limit).map((h) => <HadithCard key={h.id} h={h} />)}
      </div>
      {limit < shown.length && (
        <Button variant="outline" size="lg" className="mt-4 w-full" onClick={() => setLimit(limit + PAGE)}>
          {t.hadith.more} ({shown.length - limit})
        </Button>
      )}
    </>
  )
}

function HadithCard({ h }: { h: Hadith }) {
  const t = useT()
  const lang = useSettings((s) => s.lang)
  return (
    <article className="bg-card rounded-xl border p-5">
      <p lang="ar" className="arabic text-xl whitespace-pre-line">{h.ar}</p>
      {h.lang !== lang && <p className="bg-accent mt-3 rounded-lg p-2 text-sm">{t.hadith.fallback}</p>}
      <p lang={h.lang} className="mt-3 leading-relaxed whitespace-pre-line">{h.text}</p>
      {h.explanation && (
        <details className="mt-3 text-sm">
          <summary className="text-primary cursor-pointer font-medium">{t.hadith.explanation}</summary>
          <p lang={h.lang} className="text-muted-foreground mt-2 leading-relaxed whitespace-pre-line">{h.explanation}</p>
        </details>
      )}
      <p className="text-muted-foreground mt-3 border-t pt-3 text-sm">
        {h.ref}. {t.hadith.grade}: {h.grade} ·{' '}
        <a href={`https://hadeethenc.com/${h.lang}/browse/hadith/${h.id}`} target="_blank" rel="noreferrer" className="text-primary hover:underline">
          HadeethEnc.com
        </a>
      </p>
    </article>
  )
}
