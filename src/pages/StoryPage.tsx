import { useParams } from 'react-router'

import { PageHeader } from '@/components/PageHeader'
import { Passage } from '@/components/Passage'
import { STORIES } from '@/data/passages'
import { useT } from '@/i18n'
import { surahName } from '@/lib/quran'
import { useSettings } from '@/store/settings'

export default function StoryPage() {
  const t = useT()
  const lang = useSettings((s) => s.lang)
  const { id } = useParams()
  const story = STORIES.find((s) => s.id === id)
  if (!story) return <PageHeader title={t.nothing} back="/stories" />
  const titles: Record<string, string> = t.stories.items
  return (
    <div className="mx-auto w-full max-w-3xl">
      <PageHeader title={titles[story.id]} back="/stories" />
      <div className="grid gap-8">
        {story.refs.map((p) => (
          <section key={p.join()}>
            <h2 className="text-primary mb-2 font-semibold">{surahName(p[0], lang)}, {p[0]}:{p[1]}–{p[2]}</h2>
            <Passage passage={p} />
          </section>
        ))}
      </div>
    </div>
  )
}
