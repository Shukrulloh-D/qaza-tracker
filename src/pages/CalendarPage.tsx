import { useState } from 'react'
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'

import { PageHeader } from '@/components/PageHeader'
import { Button } from '@/components/ui/button'
import { fill, formatDate, formatHijri, formatWeekday, HIJRI_MONTHS, useT } from '@/i18n'
import { HIJRI_EVENTS, toHijri, upcomingEvents } from '@/lib/hijri'
import { addDays, todayIn } from '@/lib/prayer'
import { cn } from '@/lib/utils'
import { useSettings } from '@/store/settings'

export default function CalendarPage() {
  const t = useT()
  const lang = useSettings((s) => s.lang)
  const offset = useSettings((s) => s.hijriOffset)
  const tz = useSettings((s) => s.place.tz)
  const [today] = useState(() => todayIn(tz))
  /** Любой день внутри показанного месяца хиджры. */
  const [anchor, setAnchor] = useState(today)

  const h = toHijri(anchor, offset)
  const first = addDays(anchor, 1 - h.d)
  // В месяце хиджры 29 или 30 дней: проверяем, что 30-й день ещё в том же месяце.
  const length = toHijri(addDays(first, 29), offset).m === h.m ? 30 : 29
  const days = Array.from({ length }, (_, i) => addDays(first, i))
  const last = days[length - 1]
  const blanks = (first.getDay() + 6) % 7 // неделя начинается с понедельника

  return (
    <div className="mx-auto w-full max-w-2xl">
      <PageHeader title={t.sections.calendar[0]} subtitle={`${t.today}: ${formatHijri(toHijri(today, offset), lang)}`} back="/more" />
      <div className="bg-card rounded-xl border p-3">
        <div className="mb-2 flex items-center justify-between">
          <Button variant="ghost" size="icon" onClick={() => setAnchor(addDays(first, -1))} aria-label="←"><ChevronLeftIcon /></Button>
          <div className="text-center">
            <p className="font-semibold capitalize">{HIJRI_MONTHS[lang][h.m - 1]} {h.y}</p>
            <p className="text-muted-foreground text-sm">{formatDate(first, lang)} – {formatDate(last, lang, true)}</p>
          </div>
          <Button variant="ghost" size="icon" onClick={() => setAnchor(addDays(last, 1))} aria-label="→"><ChevronRightIcon /></Button>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center">
          {Array.from({ length: 7 }, (_, i) => (
            // 5 января 2026 — понедельник
            <span key={i} className="text-muted-foreground py-1 text-xs">{formatWeekday(new Date(2026, 0, 5 + i), lang).slice(0, lang === 'en' ? 3 : 2)}</span>
          ))}
          {days.map((d, i) => {
            const event = HIJRI_EVENTS.find((e) => e.m === h.m && e.d === i + 1)
            return (
              <div
                key={i}
                style={i === 0 ? { gridColumnStart: blanks + 1 } : undefined}
                title={event && t.calendar.events[event.id]}
                className={cn('rounded-lg py-1.5', event && 'bg-accent text-gold font-bold', d.getTime() === today.getTime() && 'bg-primary text-primary-foreground')}
              >
                <span className="block text-lg leading-tight tabular-nums">{i + 1}</span>
                <span className="block text-xs tabular-nums opacity-70">{d.getDate()}</span>
              </div>
            )
          })}
        </div>
      </div>

      <h2 className="mt-6 mb-3 text-lg font-semibold">{t.calendar.upcoming}</h2>
      <ul className="bg-card divide-y rounded-xl border">
        {upcomingEvents(today, offset).map((e) => (
          <li key={e.id} className="flex items-center gap-3 p-4">
            <span className="flex-1">
              <span className="block font-semibold">{t.calendar.events[e.id]}</span>
              <span className="text-muted-foreground text-sm">{formatDate(e.date, lang, true)}, {formatWeekday(e.date, lang)}</span>
            </span>
            <span className="text-muted-foreground text-sm tabular-nums">{e.days === 0 ? t.today : fill(t.calendar.inDays, { n: e.days })}</span>
          </li>
        ))}
      </ul>
      <p className="text-muted-foreground mt-4 text-sm">{t.calendar.note}</p>
    </div>
  )
}
