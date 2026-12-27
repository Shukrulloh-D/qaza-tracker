import { useState, type FormEvent } from 'react'
import { PencilIcon, Trash2Icon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { useT } from '@/i18n'
import { useCounters, type Counter } from '@/store/counters'

type Props = {
  counter: Counter
  onRename: () => void
  onDelete: () => void
}

const steps = [-10, -1, +1, +10] as const

export function CounterCard({ counter, onRename, onDelete }: Props) {
  // Берём из стора только нужные действия: компонент не перерисуется,
  // когда меняются другие блоки.
  const t = useT().qaza
  const change = useCounters((s) => s.change)
  const setCount = useCounters((s) => s.setCount)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState('')

  const startEditing = () => {
    setDraft(String(counter.count))
    setEditing(true)
  }

  const saveDraft = (e?: FormEvent) => {
    e?.preventDefault()
    if (draft !== '') setCount(counter.id, Number(draft))
    setEditing(false)
  }

  return (
    <Card>
      <div className="flex items-center gap-2">
        <h2 className="min-w-0 flex-1 truncate text-lg font-semibold">{counter.name}</h2>
        <Button variant="ghost" size="icon" onClick={onRename} aria-label={t.rename}>
          <PencilIcon />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={onDelete}
          aria-label={t.deleteTitle.replace('{name}', counter.name)}
          className="text-muted-foreground hover:text-destructive"
        >
          <Trash2Icon />
        </Button>
      </div>

      <div className="flex flex-col items-center py-1">
        {editing ? (
          <form onSubmit={saveDraft} className="w-40">
            <Input
              type="number"
              inputMode="numeric"
              min={0}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onBlur={() => saveDraft()}
              onKeyDown={(e) => e.key === 'Escape' && setEditing(false)}
              className="h-16 text-center text-4xl font-bold tabular-nums"
              aria-label={t.amount}
              autoFocus
            />
          </form>
        ) : (
          <button
            type="button"
            onClick={startEditing}
            className="h-16 rounded-lg px-4 text-5xl font-bold tabular-nums transition-colors hover:bg-accent"
            title={t.typeHint}
          >
            {counter.count}
          </button>
        )}
        <span className="text-muted-foreground text-sm">
          {counter.count === 0 ? t.done : t.left}
        </span>
      </div>

      <div className="grid grid-cols-4 gap-2">
        {steps.map((step) => (
          <Button
            key={step}
            variant={step === -1 ? 'default' : 'secondary'}
            size="lg"
            className="px-0 text-base tabular-nums"
            onClick={() => change(counter.id, step)}
            disabled={step < 0 && counter.count === 0}
          >
            {step > 0 ? `+${step}` : `−${-step}`}
          </Button>
        ))}
      </div>
    </Card>
  )
}
