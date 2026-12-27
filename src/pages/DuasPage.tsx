import { useState } from 'react'
import { ChevronDownIcon } from 'lucide-react'

import { DataNote } from '@/components/DataNote'
import { PageHeader } from '@/components/PageHeader'
import { Passage } from '@/components/Passage'
import { DUAS } from '@/data/passages'
import { useT } from '@/i18n'
import { cn } from '@/lib/utils'

export default function DuasPage() {
  const t = useT()
  const [open, setOpen] = useState<string | null>(null)
  const titles: Record<string, string> = t.duas.items
  return (
    <>
      <PageHeader title={t.sections.duas[0]} back="/more" />
      <DataNote>{t.duas.note}</DataNote>
      <div className="mx-auto grid w-full max-w-3xl gap-3">
        {DUAS.map((d) => {
          const isOpen = open === d.id
          return (
            <section key={d.id} className="bg-card rounded-xl border">
              <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : d.id)} className="flex w-full items-center gap-3 p-4 text-left font-semibold">
                <span className="flex-1">{titles[d.id]}</span>
                <span className="text-muted-foreground text-sm font-normal tabular-nums">{d.ref[0]}:{d.ref[1]}</span>
                <ChevronDownIcon className={cn('size-5 transition-transform', isOpen && 'rotate-180')} />
              </button>
              {/* Текст монтируется только в открытом блоке, поэтому лишние суры не загружаются. */}
              {isOpen && <div className="px-4 pb-4"><Passage passage={d.ref} /></div>}
            </section>
          )
        })}
      </div>
    </>
  )
}
