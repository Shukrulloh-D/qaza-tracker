import { useEffect, useState } from 'react'

import { PageHeader } from '@/components/PageHeader'
import { Status } from '@/components/Status'
import { Input } from '@/components/ui/input'
import { useT } from '@/i18n'
import { pickText, type Hadith } from '@/lib/hadith'
import { normalize } from '@/lib/quran'
import { useSettings } from '@/store/settings'

export default function HadithPage() {
  const t = useT()
  const lang = useSettings((s) => s.lang)
  const [list, setList] = useState<Hadith[] | null>(null)
  const [error, setError] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [query, setQuery] = useState('')

  useEffect(() => {
    let alive = true
    fetch('/data/hadith.json')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data) => alive && setList(data))
      .catch(() => alive && setError(true))
    return () => {
      alive = false
    }
  }, [attempt])

  const retry = () => {
    setError(false)
    setAttempt((a) => a + 1)
  }
  const q = normalize(query.trim())
  const shown = list?.flatMap((h) => {
    const picked = pickText(h, lang)
    if (!picked || !normalize(`${picked.text.title ?? ''} ${picked.text.text} ${h.ar}`).includes(q)) return []
    return [{ h, ...picked }]
  })

  return (
    <div className="mx-auto w-full max-w-3xl">
      <PageHeader title={t.sections.hadith[0]} back="/more" />
      {!shown ? (
        <Status error={error} retry={retry} />
      ) : (
        <>
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.hadith.searchPlaceholder} aria-label={t.search} className="mb-4 h-11" />
          {shown.some((x) => x.lang !== lang) && <p className="bg-accent mb-4 rounded-xl p-3 text-sm">{t.hadith.fallback}</p>}
          <div className="grid gap-4">
            {shown.map(({ h, lang: used, text }) => (
              <article key={h.id} className="bg-card rounded-xl border p-5">
                {text.title && <h2 className="mb-2 font-semibold">{text.title}</h2>}
                <p lang="ar" className="arabic text-xl">{h.ar}</p>
                <p lang={used} className="mt-3 leading-relaxed whitespace-pre-line">{text.text}</p>
                {text.explanation && (
                  <details className="mt-3 text-sm">
                    <summary className="text-primary cursor-pointer font-medium">{t.hadith.explanation}</summary>
                    <p className="text-muted-foreground mt-2 leading-relaxed whitespace-pre-line">{text.explanation}</p>
                  </details>
                )}
                <p className="text-muted-foreground mt-3 border-t pt-3 text-sm">
                  {text.ref}
                  {text.grade && <>. {t.hadith.grade}: {text.grade}</>}
                  {h.url && <> · <a href={h.url} target="_blank" rel="noreferrer" className="text-primary hover:underline">{t.source}</a></>}
                </p>
              </article>
            ))}
          </div>
          {shown.length === 0 && <p className="text-muted-foreground py-8 text-center">{t.nothing}</p>}
        </>
      )}
    </div>
  )
}
