import { CheckIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { LANG_NAMES, useT } from '@/i18n'
import { useSettings, useTranslations, type Lang } from '@/store/settings'

const LANGS = Object.keys(LANG_NAMES) as Lang[]

/** Кнопки языков перевода Корана. Можно включить сразу несколько или выключить все. */
export function TranslationPicker() {
  const t = useT()
  const active = useTranslations()
  const set = useSettings((s) => s.set)
  // filter по LANGS сохраняет порядок языков, в каком бы порядке их ни нажимали.
  const toggle = (l: Lang) => set({ translations: LANGS.filter((x) => (x === l ? !active.includes(x) : active.includes(x))) })

  return (
    <div role="group" aria-label={t.quran.translations} className="w-full">
      <p className="text-muted-foreground mb-2 text-sm">{t.quran.translations}</p>
      <div className="flex flex-wrap gap-2">
        {LANGS.map((l) => {
          const on = active.includes(l)
          return (
            <Button key={l} size="sm" lang={l} variant={on ? 'default' : 'outline'} aria-pressed={on} onClick={() => toggle(l)}>
              {on && <CheckIcon />}{LANG_NAMES[l]}
            </Button>
          )
        })}
      </div>
      {active.length === 0 && <p className="text-muted-foreground mt-2 text-sm">{t.quran.arabicOnly}</p>}
    </div>
  )
}
