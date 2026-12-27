import {
  BookOpenIcon, BookTextIcon, CalendarDaysIcon, CompassIcon, HandHeartIcon, LibraryIcon,
  QuoteIcon, ScrollTextIcon, SettingsIcon, SparklesIcon, TargetIcon,
} from 'lucide-react'
import { Link } from 'react-router'

import { useT } from '@/i18n'
import type { ru } from '@/i18n/ru'

export type SectionKey = keyof typeof ru.sections

const ICONS: Record<SectionKey, typeof BookTextIcon> = {
  quran: BookOpenIcon,
  names: SparklesIcon,
  hadith: QuoteIcon,
  duas: HandHeartIcon,
  stories: ScrollTextIcon,
  tasbih: TargetIcon,
  calendar: CalendarDaysIcon,
  qibla: CompassIcon,
  settings: SettingsIcon,
  sources: LibraryIcon,
}

export function SectionGrid({ keys }: { keys: SectionKey[] }) {
  const t = useT()
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {keys.map((key) => {
        const Icon = ICONS[key]
        const [title, text] = t.sections[key]
        return (
          <Link key={key} to={`/${key}`} className="bg-card hover:bg-accent flex items-center gap-4 rounded-xl border p-4 transition-colors">
            <Icon className="text-primary size-6 shrink-0" />
            <span>
              <span className="block font-semibold">{title}</span>
              <span className="text-muted-foreground block text-sm">{text}</span>
            </span>
          </Link>
        )
      })}
    </div>
  )
}
