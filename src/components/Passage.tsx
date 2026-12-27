import { Link } from 'react-router'

import { Status } from '@/components/Status'
import type { Passage as PassageRef } from '@/data/passages'
import { useT } from '@/i18n'
import { arabicDigits, forFont, surahName, useSurah } from '@/lib/quran'
import { useTranslationLang } from '@/lib/translation'
import { useSettings } from '@/store/settings'

/** Отрывок Корана: арабский текст, перевод и ссылка на суру. */
export function Passage({ passage: [s, from, to] }: { passage: PassageRef }) {
  const t = useT()
  const lang = useSettings((x) => x.lang)
  const size = useSettings((x) => x.arabicSize)
  const { lang: trLang } = useTranslationLang()
  const { data, error, retry } = useSurah(s, ['ar', trLang])

  if (!data) return <Status error={error} retry={retry} />
  const [ar, tr] = data
  const list = Array.from({ length: to - from + 1 }, (_, i) => from + i)

  return (
    <div>
      <div className="grid gap-4">
        {list.map((a) => (
          <div key={a}>
            <p lang="ar" className="arabic" style={{ fontSize: size }}>
              {forFont(ar[a - 1])} <span className="text-gold">﴿{arabicDigits(a)}﴾</span>
            </p>
            <p className="mt-1 leading-relaxed">
              {list.length > 1 && <span className="text-muted-foreground tabular-nums">{a}. </span>}
              {tr[a - 1]}
            </p>
          </div>
        ))}
      </div>
      <Link to={`/quran/${s}?a=${from}`} className="text-primary mt-3 inline-block text-sm font-medium hover:underline">
        {surahName(s, lang)}, {s}:{from}{to > from && `–${to}`} · {t.openInQuran}
      </Link>
    </div>
  )
}
