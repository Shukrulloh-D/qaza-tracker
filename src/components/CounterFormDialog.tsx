import { useState, type FormEvent } from 'react'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** create: имя + число, rename: только имя, preset: только число для 5 намазов. */
  mode: 'create' | 'rename' | 'preset'
  initialName?: string
  onSubmit: (values: { name: string; count: number }) => void
}

const texts = {
  create: { title: 'Новый блок', description: 'Например, «Бомдод» и сколько намазов пропущено.', submit: 'Создать' },
  rename: { title: 'Переименовать', description: 'Новое название блока.', submit: 'Сохранить' },
  preset: { title: '5 намазов сразу', description: 'Создадим блоки Бомдод, Пешин, Аср, Шом и Хуфтон с одинаковым числом.', submit: 'Создать' },
}

export function CounterFormDialog(props: Props) {
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent>
        {/* Форма монтируется заново при каждом открытии, поэтому поля всегда чистые. */}
        {props.open && <CounterForm {...props} />}
      </DialogContent>
    </Dialog>
  )
}

function CounterForm({ mode, initialName = '', onSubmit, onOpenChange }: Props) {
  const [name, setName] = useState(initialName)
  const [count, setCount] = useState('')
  const t = texts[mode]

  const needsName = mode !== 'preset'
  const needsCount = mode !== 'rename'
  const canSubmit = (!needsName || name.trim() !== '') && (!needsCount || count !== '')

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!canSubmit) return
    onSubmit({ name, count: Number(count) })
    onOpenChange(false)
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-5">
      <DialogHeader>
        <DialogTitle>{t.title}</DialogTitle>
        <DialogDescription>{t.description}</DialogDescription>
      </DialogHeader>

      {needsName && (
        <div className="grid gap-2">
          <Label htmlFor="counter-name">Название</Label>
          <Input
            id="counter-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Бомдод"
            maxLength={40}
            autoFocus
          />
        </div>
      )}

      {needsCount && (
        <div className="grid gap-2">
          <Label htmlFor="counter-count">Сколько осталось восполнить</Label>
          <Input
            id="counter-count"
            type="number"
            inputMode="numeric"
            min={0}
            value={count}
            onChange={(e) => setCount(e.target.value)}
            placeholder="150"
            autoFocus={!needsName}
          />
        </div>
      )}

      <DialogFooter>
        <Button type="button" variant="outline" size="lg" onClick={() => onOpenChange(false)}>
          Отмена
        </Button>
        <Button type="submit" size="lg" disabled={!canSubmit}>
          {t.submit}
        </Button>
      </DialogFooter>
    </form>
  )
}
