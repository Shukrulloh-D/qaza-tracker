import { RotateCcwIcon } from 'lucide-react'

import { PageHeader } from '@/components/PageHeader'
import { Button } from '@/components/ui/button'
import { useT } from '@/i18n'
import { useTasbih } from '@/store/tasbih'

const TARGETS = [33, 34, 99, 100]
const R = 46
const LENGTH = 2 * Math.PI * R

export default function TasbihPage() {
  const t = useT()
  const { count, target, total, tap, reset, setTarget } = useTasbih()
  // Круг заполняется заново после каждой достигнутой цели.
  const inRound = count === 0 ? 0 : ((count - 1) % target) + 1

  const press = () => {
    tap()
    // Короткая вибрация на каждое нажатие и длинная на цели (на iPhone не поддерживается).
    navigator.vibrate?.(inRound + 1 === target ? 200 : 15)
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col">
      <PageHeader title={t.sections.tasbih[0]} back="/more" />
      <div className="mb-6 flex items-center justify-center gap-2">
        <span className="text-muted-foreground text-sm">{t.tasbih.goal}:</span>
        {TARGETS.map((n) => (
          <Button key={n} size="sm" variant={n === target ? 'default' : 'outline'} onClick={() => setTarget(n)} aria-pressed={n === target}>{n}</Button>
        ))}
      </div>
      <button type="button" onClick={press} className="relative mx-auto aspect-square w-full max-w-80 touch-manipulation rounded-full transition-transform select-none active:scale-[0.97]">
        <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden="true">
          <circle cx="50" cy="50" r={R} className="fill-card stroke-muted" strokeWidth="5" />
          <circle cx="50" cy="50" r={R} fill="none" className="stroke-primary transition-[stroke-dashoffset]" strokeWidth="5" strokeLinecap="round" strokeDasharray={LENGTH} strokeDashoffset={LENGTH * (1 - inRound / target)} opacity={inRound ? 1 : 0} />
        </svg>
        <span className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-7xl font-bold tabular-nums" aria-live="polite">{count}</span>
          <span className="text-muted-foreground">{count === 0 ? t.tasbih.tap : `${inRound} / ${target}`}</span>
        </span>
      </button>
      <div className="mt-6 flex items-center justify-between">
        <span className="text-muted-foreground text-sm tabular-nums">{t.tasbih.total}: {total}</span>
        <Button variant="outline" onClick={reset} disabled={count === 0}><RotateCcwIcon />{t.tasbih.reset}</Button>
      </div>
      <p className="text-muted-foreground mt-6 text-sm">{t.tasbih.note}</p>
    </div>
  )
}
