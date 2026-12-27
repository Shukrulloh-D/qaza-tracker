import { useEffect, useState } from 'react'
import { MapPinIcon } from 'lucide-react'

import { PageHeader } from '@/components/PageHeader'
import { Button } from '@/components/ui/button'
import { useT } from '@/i18n'
import { distanceToKaaba, getQibla } from '@/lib/prayer'
import { usePlaceName } from '@/lib/usePrayer'
import { cn } from '@/lib/utils'
import { useSettings } from '@/store/settings'

/** iOS отдаёт готовый курс в webkitCompassHeading и требует разрешения по нажатию. */
type CompassEvent = DeviceOrientationEvent & { webkitCompassHeading?: number }
type OrientationApi = { requestPermission?: () => Promise<'granted' | 'denied'> }

export default function QiblaPage() {
  const t = useT()
  const place = useSettings((s) => s.place)
  const name = usePlaceName()
  const qibla = getQibla(place.lat, place.lng)
  const [status, setStatus] = useState<'off' | 'on' | 'none' | 'denied'>('off')
  const [heading, setHeading] = useState<number | null>(null)

  useEffect(() => {
    if (status !== 'on') return
    const onMove = (e: Event) => {
      const { webkitCompassHeading, absolute, alpha } = e as CompassEvent
      if (webkitCompassHeading !== undefined) setHeading(webkitCompassHeading)
      else if (absolute && alpha !== null) setHeading((360 - alpha) % 360)
    }
    // Chrome на Android даёт курс относительно севера только в deviceorientationabsolute.
    const type = 'ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation'
    window.addEventListener(type, onMove)
    return () => window.removeEventListener(type, onMove)
  }, [status])

  // Компаса может не быть (ноутбук): если за 2 секунды нет данных, говорим об этом.
  useEffect(() => {
    if (status !== 'on' || heading !== null) return
    const id = setTimeout(() => setStatus('none'), 2000)
    return () => clearTimeout(id)
  }, [status, heading])

  const enable = async () => {
    const api = window.DeviceOrientationEvent as (typeof DeviceOrientationEvent & OrientationApi) | undefined
    if (!api) return setStatus('none')
    try {
      const granted = !api.requestPermission || (await api.requestPermission()) === 'granted'
      setStatus(granted ? 'on' : 'denied')
    } catch {
      setStatus('denied')
    }
  }

  const north = heading ?? 0
  const diff = Math.abs(((qibla - north + 540) % 360) - 180)
  const aligned = heading !== null && diff < 5

  return (
    <div className="mx-auto w-full max-w-md text-center">
      <div className="text-left">
        <PageHeader title={t.sections.qibla[0]} subtitle={<span className="flex items-center gap-1"><MapPinIcon className="size-3.5" />{name}</span>} back="/prayer" />
      </div>
      <svg viewBox="-110 -110 220 220" className="mx-auto w-full max-w-80" role="img" aria-label={`${t.sections.qibla[0]}: ${Math.round(qibla)}° ${t.qibla.fromNorth}`}>
        <g style={{ transform: `rotate(${-north}deg)` }}>
          <circle r="100" className="fill-card stroke-border" strokeWidth="2" />
          {Array.from({ length: 72 }, (_, i) => (
            <line key={i} y1={-98} y2={i % 6 === 0 ? -88 : -93} transform={`rotate(${i * 5})`} className="stroke-muted-foreground" strokeWidth={i % 18 === 0 ? 2.5 : 1} />
          ))}
          {['N', 'E', 'S', 'W'].map((d, i) => (
            <text key={d} transform={`rotate(${i * 90}) translate(0 -72)`} textAnchor="middle" className={cn('text-[14px] font-bold', d === 'N' ? 'fill-destructive' : 'fill-muted-foreground')}>{d}</text>
          ))}
          <g transform={`rotate(${qibla})`} className={aligned ? 'fill-gold stroke-gold' : 'fill-primary stroke-primary'}>
            <line y1="20" y2="-52" strokeWidth="5" strokeLinecap="round" />
            <path d="M0 -66 L10 -46 L-10 -46 Z" stroke="none" />
          </g>
          <circle r="6" className="fill-foreground" />
        </g>
        <path d="M0 -101 L6 -110 L-6 -110 Z" className="fill-foreground" />
      </svg>
      <p className="mt-4 text-4xl font-bold tabular-nums">{Math.round(qibla)}°</p>
      <p className="text-muted-foreground">{t.qibla.fromNorth}</p>
      <p className="mt-1 text-sm">{t.qibla.distance}: <b className="tabular-nums">{distanceToKaaba(place.lat, place.lng)}</b> {t.km}</p>
      <div className="mt-5 min-h-12">
        {status === 'off' && <Button size="lg" onClick={enable}>{t.qibla.enable}</Button>}
        {aligned && <p className="text-gold font-semibold">{t.qibla.aligned}</p>}
        {status === 'none' && <p>{t.qibla.noCompass}</p>}
        {status === 'denied' && <p>{t.qibla.denied}</p>}
      </div>
      <p className="text-muted-foreground text-sm">{t.qibla.hint}</p>
    </div>
  )
}
