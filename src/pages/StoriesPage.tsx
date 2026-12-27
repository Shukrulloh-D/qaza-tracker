import { ChevronRightIcon } from 'lucide-react'
import { Link } from 'react-router'

import { DataNote } from '@/components/DataNote'
import { PageHeader } from '@/components/PageHeader'
import { STORIES } from '@/data/passages'
import { useT } from '@/i18n'

export default function StoriesPage() {
  const t = useT()
  const titles: Record<string, string> = t.stories.items
  return (
    <>
      <PageHeader title={t.sections.stories[0]} back="/more" />
      <DataNote>{t.stories.note}</DataNote>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {STORIES.map((s) => (
          <Link key={s.id} to={`/stories/${s.id}`} className="bg-card hover:bg-accent flex items-center gap-2 rounded-xl border p-4 transition-colors">
            <span className="flex-1">
              <span className="block font-semibold">{titles[s.id]}</span>
              <span className="text-muted-foreground text-sm tabular-nums">{s.refs.map(([n, a, b]) => `${n}:${a}–${b}`).join(', ')}</span>
            </span>
            <ChevronRightIcon className="text-muted-foreground size-5" />
          </Link>
        ))}
      </div>
    </>
  )
}
