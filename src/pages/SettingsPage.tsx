import { useState, type ReactNode } from 'react'
import { DownloadIcon, LocateFixedIcon, MinusIcon, PlusIcon } from 'lucide-react'

import { PageHeader } from '@/components/PageHeader'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/select'
import { CITIES } from '@/data/cities'
import { LANG_NAMES, useT } from '@/i18n'
import { PRAYERS } from '@/lib/prayer'
import { loadSurah, SURAHS } from '@/lib/quran'
import { METHODS, useSettings, useTranslations, type Lang, type MethodId, type Theme } from '@/store/settings'

export default function SettingsPage() {
  const t = useT()
  const s = useSettings()
  const [gpsError, setGpsError] = useState(false)

  const locate = () => {
    setGpsError(false)
    if (!('geolocation' in navigator)) return setGpsError(true)
    navigator.geolocation.getCurrentPosition(
      ({ coords }) =>
        s.set({
          place: {
            id: 'gps',
            lat: coords.latitude,
            lng: coords.longitude,
            tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
          },
        }),
      () => setGpsError(true),
      { timeout: 15000 },
    )
  }

  return (
    <div className="mx-auto w-full max-w-xl">
      <PageHeader title={t.sections.settings[0]} back="/more" />
      <div className="grid gap-6">
        <Field label={t.settings.language}>
          <Choices<Lang> value={s.lang} options={LANG_NAMES} onChange={(lang) => s.set({ lang })} />
        </Field>
        <Field label={t.settings.theme}>
          <Choices<Theme> value={s.theme} options={t.settings.themes} onChange={(theme) => s.set({ theme })} />
        </Field>
        <Field label={t.settings.city}>
          <Select
            aria-label={t.settings.city}
            value={s.place.id}
            onChange={(e) => {
              const c = CITIES.find((x) => x.id === e.target.value)
              if (c) s.set({ place: { id: c.id, lat: c.lat, lng: c.lng, tz: c.tz } })
            }}
          >
            {s.place.id === 'gps' && <option value="gps">{t.settings.gps}</option>}
            {CITIES.map((c) => <option key={c.id} value={c.id}>{c[s.lang]}</option>)}
          </Select>
          <Button variant="outline" onClick={locate} className="mt-2"><LocateFixedIcon />{t.settings.myLocation}</Button>
          {gpsError && <p role="alert" className="text-destructive mt-2 text-sm">{t.settings.gpsError}</p>}
        </Field>
        <Field label={t.settings.method}>
          <Select aria-label={t.settings.method} value={s.method} onChange={(e) => s.set({ method: e.target.value as MethodId })}>
            {METHODS.map((m) => <option key={m} value={m}>{t.methods[m]}</option>)}
          </Select>
        </Field>
        <Field label={t.settings.asr}>
          <Choices<'hanafi' | 'shafi'> value={s.madhab} options={{ hanafi: t.settings.hanafi, shafi: t.settings.shafi }} onChange={(madhab) => s.set({ madhab })} />
        </Field>
        <Field label={t.settings.offsets} hint={t.settings.offsetsHint}>
          <div className="bg-card divide-y rounded-xl border">
            {PRAYERS.map((p) => (
              <Stepper key={p} label={t.prayers[p]} value={s.offsets[p]} limit={60} onChange={(n) => s.set({ offsets: { ...s.offsets, [p]: n } })} />
            ))}
          </div>
        </Field>
        <div className="bg-card rounded-xl border">
          <Stepper label={t.settings.hijri} value={s.hijriOffset} limit={2} onChange={(hijriOffset) => s.set({ hijriOffset })} />
        </div>
        <Field label={t.settings.offline} hint={t.settings.offlineHint}>
          <OfflineDownload />
        </Field>
      </div>
    </div>
  )
}

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-2 font-semibold">{label}</h2>
      {hint && <p className="text-muted-foreground mb-2 text-sm">{hint}</p>}
      {children}
    </section>
  )
}

type ChoicesProps<T extends string> = { value: T; options: Record<T, string>; onChange: (v: T) => void }

function Choices<T extends string>({ value, options, onChange }: ChoicesProps<T>) {
  return (
    <div className="flex flex-wrap gap-2">
      {(Object.keys(options) as T[]).map((k) => (
        <Button key={k} variant={k === value ? 'default' : 'outline'} aria-pressed={k === value} onClick={() => onChange(k)} className="h-auto min-h-9 whitespace-normal">
          {options[k]}
        </Button>
      ))}
    </div>
  )
}

type StepperProps = { label: string; value: number; limit: number; onChange: (n: number) => void }

function Stepper({ label, value, limit, onChange }: StepperProps) {
  return (
    <div className="flex items-center gap-2 px-4 py-2">
      <span className="flex-1">{label}</span>
      <Button variant="outline" size="icon" disabled={value <= -limit} onClick={() => onChange(value - 1)} aria-label={`${label} −1`}><MinusIcon /></Button>
      <span className="w-10 text-center tabular-nums">{value > 0 ? `+${value}` : value}</span>
      <Button variant="outline" size="icon" disabled={value >= limit} onClick={() => onChange(value + 1)} aria-label={`${label} +1`}><PlusIcon /></Button>
    </div>
  )
}

/** Запрашивает все суры: service worker кладёт их в кэш, и дальше они открываются без сети. */
function OfflineDownload() {
  const t = useT()
  const lang = useSettings((s) => s.lang)
  const translations = useTranslations()
  const [done, setDone] = useState(0)
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'error'>('idle')

  const download = async () => {
    setState('busy')
    setDone(0)
    try {
      // По одной суре, чтобы не открывать 228 запросов разом.
      for (const s of SURAHS) {
        // Язык интерфейса нужен дуа и историям, даже если в Коране выбран другой перевод.
        await Promise.all((['ar', lang, ...translations] as const).map((l) => loadSurah(s.n, l)))
        setDone(s.n)
      }
      setState('done')
    } catch {
      setState('error')
    }
  }
  return (
    <>
      <Button variant="outline" onClick={download} disabled={state === 'busy' || state === 'done'}>
        <DownloadIcon />
        {state === 'busy' ? `${done} / 114` : state === 'done' ? t.settings.downloaded : t.settings.download}
      </Button>
      {state === 'error' && <p role="alert" className="text-destructive mt-2 text-sm">{t.loadError}</p>}
    </>
  )
}
