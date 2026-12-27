import { BookOpenIcon, ChevronRightIcon, ListChecksIcon, MapPinIcon } from 'lucide-react'
import { Link } from 'react-router'

import { SectionGrid } from '@/components/SectionGrid'
import { formatDate, formatHijri, formatWeekday, useT } from '@/i18n'
import { toHijri } from '@/lib/hijri'
import { formatLeft, formatTime, getDayTimes, getNext, PRAYERS, todayIn } from '@/lib/prayer'
import { surahName } from '@/lib/quran'
import { useNow, usePlaceName, usePrayerConfig } from '@/lib/usePrayer'
import { cn } from '@/lib/utils'
import { useCounters } from '@/store/counters'
import { useReader } from '@/store/reader'
import { useSettings } from '@/store/settings'

export function HomePage() {
  const t = useT()
  const lang = useSettings((s) => s.lang)
  const hijriOffset = useSettings((s) => s.hijriOffset)
  const counters = useCounters((s) => s.counters)
  const last = useReader((s) => s.last)
  const cfg = usePrayerConfig()
  const place = usePlaceName()
  const now = useNow()

  const today = todayIn(cfg.place.tz, now)
  const times = getDayTimes(today, cfg)
  const next = getNext(now, cfg)
  const qazaLeft = counters.reduce((sum, c) => sum + c.count, 0)

  return (
    <>
      <Link
        to="/prayer"
        className="block overflow-hidden rounded-2xl bg-[oklch(0.36_0.08_165)] text-white shadow-sm transition-transform active:scale-[0.99]"
      >
        <div className="p-5 sm:p-7">
          <div className="flex items-start justify-between gap-3 text-sm text-white/80">
            <p>
              <span className="capitalize">{formatWeekday(today, lang)}</span>, {formatDate(today, lang)}
              <br />
              {formatHijri(toHijri(today, hijriOffset), lang)}
            </p>
            <p className="flex items-center gap-1"><MapPinIcon className="size-4" /> {place}</p>
          </div>
          <p className="mt-6 text-sm text-white/80">{t.home.next}</p>
          <div className="flex flex-wrap items-baseline gap-x-4">
            <p className="text-4xl font-bold sm:text-5xl">{t.prayers[next.key]}</p>
            <p className="text-4xl font-light tabular-nums sm:text-5xl">{formatTime(next.at, cfg.place.tz)}</p>
          </div>
          <p className="mt-1 text-white/80 tabular-nums">
            {t.home.in} {formatLeft(next.at.getTime() - now.getTime())}
          </p>
        </div>
        <div className="grid grid-cols-3 gap-y-3 bg-black/15 px-2 py-3 text-center sm:grid-cols-6">
          {PRAYERS.map((p) => (
            <div key={p} className={cn('text-white/75', p === next.key && 'font-semibold text-white')}>
              <p className="text-xs">{t.prayers[p]}</p>
              <p className="tabular-nums">{formatTime(times[p], cfg.place.tz)}</p>
            </div>
          ))}
        </div>
      </Link>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Shortcut
          to={last ? `/quran/${last.s}?a=${last.a}` : '/quran'}
          icon={<BookOpenIcon className="size-5" />}
          label={last ? t.home.continueReading : t.home.startReading}
          value={last ? `${surahName(last.s, lang)}, ${last.s}:${last.a}` : 'العربية · RU · TG · EN'}
        />
        <Shortcut
          to="/qaza"
          icon={<ListChecksIcon className="size-5" />}
          label={counters.length > 0 ? t.home.qazaLeft : t.nav.qaza}
          value={counters.length > 0 ? String(qazaLeft) : t.home.qazaNone}
        />
      </div>

      <h2 className="mt-8 mb-3 text-lg font-semibold">{t.home.sections}</h2>
      <SectionGrid keys={['quran', 'names', 'hadith', 'duas', 'stories', 'tasbih', 'calendar', 'qibla']} />
    </>
  )
}

type ShortcutProps = { to: string; icon: React.ReactNode; label: string; value: string }

function Shortcut({ to, icon, label, value }: ShortcutProps) {
  return (
    <Link to={to} className="bg-card hover:bg-accent flex items-center gap-3 rounded-xl border p-4 transition-colors">
      <span className="text-primary">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="text-muted-foreground block text-sm">{label}</span>
        <span className="block truncate font-semibold tabular-nums">{value}</span>
      </span>
      <ChevronRightIcon className="text-muted-foreground size-5" />
    </Link>
  )
}
