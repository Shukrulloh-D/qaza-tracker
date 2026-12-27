import { useState } from 'react'

import { PageHeader } from '@/components/PageHeader'
import { Passage } from '@/components/Passage'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import meanings from '@/data/name-meanings.json'
import names from '@/data/names.json'
import { EDITIONS } from '@/data/translations'
import { fill, useT } from '@/i18n'
import { normalize } from '@/lib/quran'
import { useSettings } from '@/store/settings'

type Name = { ar: string; en: string; enName: string; ru: string; tg: string; ref?: number[]; exact?: boolean }
const NAMES = names as Name[]

export default function NamesPage() {
  const t = useT()
  const lang = useSettings((s) => s.lang)
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState<number | null>(null)
  const label = (n: Name) => (lang === 'en' ? n.enName : n[lang])

  const q = normalize(query.trim())
  const list = NAMES.map((n, i) => ({ n, i })).filter(({ n, i }) => [n.ru, n.tg, n.enName, n.en, n.ar, meanings[i].ru.short, meanings[i].tg.short].some((x) => normalize(x).includes(q)))
  const name = open === null ? null : NAMES[open]
  const meaning = open === null || lang === 'en' ? null : meanings[open][lang]

  return (
    <>
      <PageHeader title={t.sections.names[0]} back="/more" />
      <p>{t.names.intro}</p>
      <p className="text-muted-foreground mt-2 text-sm">{t.names.listNote}</p>
      <p className="bg-accent my-4 rounded-xl p-3 text-sm">{t.names.pageNote}</p>
      <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.search} aria-label={t.search} className="mb-4 h-11" />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {list.map(({ n, i }) => (
          <button key={i} type="button" onClick={() => setOpen(i)} className="bg-card hover:bg-accent relative flex flex-col items-center rounded-xl border px-2 pt-5 pb-4 text-center transition-colors">
            <span className="text-muted-foreground absolute top-2 left-3 text-xs tabular-nums">{i + 1}</span>
            <span lang="ar" className="arabic text-2xl">{n.ar}</span>
            <span className="font-semibold">{label(n)}</span>
            <span className="text-muted-foreground text-sm">{lang === 'en' ? n.en : meanings[i][lang].short}</span>
          </button>
        ))}
      </div>
      {list.length === 0 && <p className="text-muted-foreground py-8 text-center">{t.nothing}</p>}

      <Dialog open={name !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-h-[85dvh] overflow-y-auto">
          {name && (
            <>
              <DialogHeader>
                <p lang="ar" className="arabic text-center text-4xl">{name.ar}</p>
                <DialogTitle className="text-center">{label(name)}</DialogTitle>
                <DialogDescription className={meaning ? 'text-foreground text-center text-lg' : 'text-center'}>
                  {meaning ? meaning.short : `${t.names.english}: ${name.en}`}
                </DialogDescription>
              </DialogHeader>
              {meaning && (
                <div className="text-center">
                  <p>{meaning.text}</p>
                  <p className="text-muted-foreground mt-3 text-xs">
                    {meaning.ayah ? fill(t.names.fromAyah, { author: EDITIONS[lang].author }) : t.names.unofficial} {t.names.textNote}
                  </p>
                  <p className="text-muted-foreground mt-1 text-xs">{t.names.english}: <span lang="en">{name.en}</span></p>
                </div>
              )}
              {name.ref ? (
                <div>
                  <p className="text-muted-foreground mb-1 text-sm">{name.exact ? t.names.exact : t.names.related}</p>
                  <Passage passage={[name.ref[0], name.ref[1], name.ref[1]]} />
                </div>
              ) : (
                <p className="text-muted-foreground text-center text-sm">{t.names.none}</p>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
