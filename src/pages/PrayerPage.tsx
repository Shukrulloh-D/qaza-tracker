import { useState } from 'react'
import { ChevronLeftIcon, ChevronRightIcon, CompassIcon, MapPinIcon, SettingsIcon } from 'lucide-react'
import { Link } from 'react-router'

import { PageHeader } from '@/components/PageHeader'
import { Button } from '@/components/ui/button'
import { formatDate, formatHijri, formatWeekday, useT } from '@/i18n'
import { toHijri } from '@/lib/hijri'
import { addDays, formatLeft, formatTime, getDayTimes, getNext, PRAYERS, todayIn } from '@/lib/prayer'
import { useNow, usePlaceName, usePrayerConfig } from '@/lib/usePrayer'
import { cn } from '@/lib/utils'
import { useSettings } from '@/store/settings'

export default function PrayerPage() {
  const t = useT()
  const lang = useSettings((s) => s.lang)
  const hijriOffset = useSettings((s) => s.hijriOffset)
  const cfg = usePrayerConfig()
  const place = usePlaceName()
  const now = useNow()
  /** На сколько дней ушли от сегодня стрелками. */
  const [shift, setShift] = useState(0)

  const tz = cfg.place.tz
  const day = addDays(todayIn(tz, now), shift)
  const times = getDayTimes(day, cfg)
  const next = getNext(now, cfg)

  return (
    <>
      <PageHeader title={t.prayer.title} subtitle={<span className="flex items-center gap-1"><MapPinIcon className="size-3.5" />{place}</span>}>
        <Button asChild variant="outline"><Link to="/qibla"><CompassIcon />{t.sections.qibla[0]}</Link></Button>
        <Button asChild variant="ghost" size="icon"><Link to="/settings" aria-label={t.sections.settings[0]}><SettingsIcon /></Link></Button>
      </PageHeader>

      <div className="mx-auto w-full max-w-xl">
        <div className="mb-3 flex items-center justify-between">
          <Button variant="ghost" size="icon" onClick={() => setShift(shift - 1)} aria-label={t.prayer.prevDay}><ChevronLeftIcon /></Button>
          <button type="button" onClick={() => setShift(0)} className="text-center">
            <span className="block font-semibold">
              {shift === 0 && `${t.today}, `}{formatWeekday(day, lang)}, {formatDate(day, lang)}
            </span>
            <span className="text-muted-foreground text-sm">{formatHijri(toHijri(day, hijriOffset), lang)}</span>
          </button>
          <Button variant="ghost" size="icon" onClick={() => setShift(shift + 1)} aria-label={t.prayer.nextDay}><ChevronRightIcon /></Button>
        </div>

        <ul className="bg-card divide-y overflow-hidden rounded-xl border">
          {PRAYERS.map((p) => {
            const isNext = times[p].getTime() === next.at.getTime()
            return (
              <li key={p} className={cn('flex items-center px-5 py-3.5 text-lg', isNext && 'bg-primary text-primary-foreground font-semibold', p === 'sunrise' && !isNext && 'text-muted-foreground')}>
                <span className="flex-1">{t.prayers[p]}</span>
                {isNext && <span className="mr-4 text-sm font-normal tabular-nums">{t.home.in} {formatLeft(next.at.getTime() - now.getTime())}</span>}
                <span className="tabular-nums">{formatTime(times[p], tz)}</span>
              </li>
            )
          })}
        </ul>
        <dl className="text-muted-foreground mt-3 grid gap-1 px-5 text-sm">
          <div className="flex justify-between"><dt>{t.prayer.middle}</dt><dd className="tabular-nums">{formatTime(times.middleOfNight, tz)}</dd></div>
          <div className="flex justify-between"><dt>{t.prayer.lastThird}</dt><dd className="tabular-nums">{formatTime(times.lastThird, tz)}</dd></div>
          <div className="flex justify-between gap-4"><dt>{t.prayer.method}</dt><dd className="text-right">{t.methods[cfg.method]}</dd></div>
        </dl>
        <p className="text-muted-foreground mt-4 px-5 text-sm">{t.prayer.note}</p>
      </div>

      <MonthTable day={day} />
    </>
  )
}

/** Расписание на месяц, в котором находится выбранный день. */
function MonthTable({ day }: { day: Date }) {
  const t = useT()
  const cfg = usePrayerConfig()
  const y = day.getFullYear()
  const m = day.getMonth()
  const days = Array.from({ length: new Date(y, m + 1, 0).getDate() }, (_, i) => new Date(y, m, i + 1))
  return (
    <details className="bg-card mt-6 rounded-xl border">
      <summary className="cursor-pointer p-4 font-semibold select-none">{t.prayer.month}</summary>
      <div className="overflow-x-auto">
        <table className="w-full text-center text-sm tabular-nums">
          <thead>
            <tr className="text-muted-foreground">
              <th className="p-2 font-medium">{t.prayer.day}</th>
              {PRAYERS.map((p) => <th key={p} className="p-2 font-medium">{t.prayers[p]}</th>)}
            </tr>
          </thead>
          <tbody>
            {days.map((d) => {
              const times = getDayTimes(d, cfg)
              return (
                <tr key={d.getDate()} className={cn('border-t', d.getDate() === day.getDate() && 'bg-accent font-semibold')}>
                  <td className="p-2">{d.getDate()}</td>
                  {PRAYERS.map((p) => <td key={p} className="p-2">{formatTime(times[p], cfg.place.tz)}</td>)}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </details>
  )
}
