import type { ReactNode } from 'react'

import { PageHeader } from '@/components/PageHeader'
import { AVAILABLE, HADITH_SOURCE, type Edition } from '@/data/translations'
import { useT } from '@/i18n'

export default function SourcesPage() {
  const t = useT()
  const s = t.sources
  return (
    <div className="mx-auto w-full max-w-2xl">
      <PageHeader title={t.sections.sources[0]} back="/more" />
      <p className="mb-5">{s.intro}</p>
      <dl className="bg-card divide-y rounded-xl border">
        <Row title={s.arabic}><Out url="https://quranenc.com">QuranEnc.com</Out></Row>
        <Row title={s.russian}><EditionLink edition={AVAILABLE.ru} /></Row>
        <Row title={s.english}><EditionLink edition={AVAILABLE.en} /></Row>
        {AVAILABLE.tg && <Row title={s.tajik}><EditionLink edition={AVAILABLE.tg} /></Row>}
        <Row title={s.names}>{s.namesText}</Row>
        <Row title={s.hadith}><EditionLink edition={HADITH_SOURCE} /></Row>
        <Row title={s.times}>{s.timesText}</Row>
        <Row title={s.audio}>{s.audioText}</Row>
        <Row title={s.hijri}>{s.hijriText}</Row>
      </dl>
      <p className="text-muted-foreground mt-5 text-sm">{s.advice}</p>
    </div>
  )
}

const Row = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="p-4">
    <dt className="font-semibold">{title}</dt>
    <dd className="text-muted-foreground mt-0.5 text-sm">{children}</dd>
  </div>
)

const Out = ({ url, children }: { url: string; children: ReactNode }) => (
  <a href={url} target="_blank" rel="noreferrer" className="text-primary hover:underline">{children}</a>
)

const EditionLink = ({ edition: e }: { edition: Edition | null }) =>
  e && <>{e.author}, <Out url={e.url}>{e.source}</Out>{e.version && `, ${e.version}`}</>
