import { useEffect, useMemo, useState } from 'react'

import { CITIES } from '@/data/cities'
import { useT } from '@/i18n'
import type { PrayerConfig } from '@/lib/prayer'
import { useSettings } from '@/store/settings'

/** Текущее время, обновляется каждые ms миллисекунд. */
export function useNow(ms = 1000) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), ms)
    return () => clearInterval(id)
  }, [ms])
  return now
}

export function usePrayerConfig(): PrayerConfig {
  const place = useSettings((s) => s.place)
  const method = useSettings((s) => s.method)
  const madhab = useSettings((s) => s.madhab)
  const offsets = useSettings((s) => s.offsets)
  return useMemo(() => ({ place, method, madhab, offsets }), [place, method, madhab, offsets])
}

export function usePlaceName() {
  const t = useT()
  const lang = useSettings((s) => s.lang)
  const id = useSettings((s) => s.place.id)
  return CITIES.find((c) => c.id === id)?.[lang] ?? t.settings.gps
}
