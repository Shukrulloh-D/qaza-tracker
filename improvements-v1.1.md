# Улучшения v1.1: сетка 3+2, план в день, памятка

Всё проверено: сборка и линт проходят, на ноутбуке блоки встают 3 сверху и 2 снизу по центру.
Готовые файлы лежат рядом в папке `v1.1/`, можно просто заменить ими свои.

## 1. Сетка 3 + 2 (файл `src/App.tsx`)

**Почему было 2-2-1:** контейнер `max-w-2xl` узкий (672px), и сетка `grid sm:grid-cols-2` даёт максимум 2 колонки.
Grid всегда прижимает последний ряд влево, поэтому центрировать неполный ряд удобнее через **flex-wrap + justify-center**.

**а)** Расширьте контейнер. Найдите строку:

```tsx
<div className="mx-auto flex min-h-dvh max-w-2xl flex-col px-4 pt-6 pb-28">
```

замените `max-w-2xl` на `max-w-5xl`:

```tsx
<div className="mx-auto flex min-h-dvh max-w-5xl flex-col px-4 pt-6 pb-28">
```

**б)** Замените весь блок `<main>…</main>` на этот:

```tsx
<main className="flex flex-wrap justify-center gap-4">
  {counters.map((counter) => (
    <div
      key={counter.id}
      className="w-full sm:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-2rem)/3)]"
    >
      <CounterCard
        counter={counter}
        onRename={() => setDialog({ type: 'rename', counter })}
        onDelete={() => setDialog({ type: 'delete', counter })}
      />
    </div>
  ))}
</main>
```

Ширина карточки: на телефоне `w-full` (1 в ряд), с `sm` (640px) половина, с `lg` (1024px) треть.
`- 1rem` и `- 2rem` вычитают промежутки `gap-4` (1rem) между карточками, иначе 3 штуки не влезут в ряд.
`key` переехал на внешний `div`, потому что React нужен key на элементе, который возвращает `map`.

## 2. План «сколько в день» (новый файл `src/components/DailyPlan.tsx`)

Выбираете 1, 2, 3 или 5 каза за каждый намаз в день, и приложение считает дату окончания.
Например, 750 всего и 3 в день: 750 / (3 × 5) = 50 дней.

```tsx
import { useState } from 'react'

import { Button } from '@/components/ui/button'

const OPTIONS = [1, 2, 3, 5] as const
const KEY = 'qaza-daily-goal'

/** Показывает, за сколько дней всё восполнится при N каза в день по каждому намазу. */
export function DailyPlan({ total }: { total: number }) {
  // Выбор запоминаем в localStorage, чтобы не выбирать заново.
  const [perDay, setPerDay] = useState(() => Number(localStorage.getItem(KEY)) || 1)
  // Дату «сегодня» берём один раз при первом рендере.
  const [today] = useState(() => new Date())
  const choose = (n: number) => {
    setPerDay(n)
    localStorage.setItem(KEY, String(n))
  }

  // 5 намазов в день × perDay каза за каждый
  const days = Math.ceil(total / (perDay * 5))
  const finishDate = new Date(today)
  finishDate.setDate(today.getDate() + days)
  const finish = finishDate.toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  return (
    <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
      <span className="text-muted-foreground">Каза за каждый намаз в день:</span>
      {OPTIONS.map((n) => (
        <Button
          key={n}
          size="sm"
          variant={n === perDay ? 'default' : 'outline'}
          className="w-9 px-0"
          onClick={() => choose(n)}
        >
          {n}
        </Button>
      ))}
      <span className="w-full">
        Закончите примерно за <b className="tabular-nums">{days}</b> дн., к {finish}
      </span>
    </div>
  )
}
```

Подключение в `src/App.tsx`. Импорт наверху:

```tsx
import { DailyPlan } from '@/components/DailyPlan'
```

И внутри `<header>`, сразу после абзаца «Всего осталось»:

```tsx
{total > 0 && <DailyPlan total={total} />}
```

Зачем `useState(() => new Date())`: функция внутри `useState` выполняется один раз. Линтер не любит `new Date()` прямо в рендере,
потому что при каждом рендере получается новое значение.

## 3. Памятка о каза (новый файл `src/components/QazaInfo.tsx`)

Сворачиваемый блок внизу страницы. Тег `<details>` открывается и закрывается сам, без useState.

```tsx
/** Короткая памятка. Раскрывается по нажатию, без JavaScript (тег <details>). */
export function QazaInfo() {
  return (
    <details className="bg-card mt-6 rounded-xl border p-4 text-sm leading-relaxed">
      <summary className="cursor-pointer font-semibold select-none">Памятка о каза-намазах</summary>
      <ul className="text-muted-foreground mt-3 list-disc space-y-2 pl-5">
        <li>Каза восполняют только фарз-намазы. Сунна не восполняется.</li>
        <li>
          Если точное число забыто, берут число побольше: лучше совершить лишний, чем недосчитать.
        </li>
        <li>
          Удобный способ: после каждого текущего фарза совершать один каза того же намаза. Так
          уходит 5 каза в день.
        </li>
        <li>
          Когда пропущенных много, в намерении говорят «первый (или последний) пропущенный бомдод,
          который на мне».
        </li>
        <li>По ханафитскому мазхабу витр тоже восполняется.</li>
        <li>Каза не совершают во время восхода, зенита и захода солнца.</li>
      </ul>
      <p className="text-muted-foreground mt-3 text-xs">
        Это краткая справка. По спорным вопросам уточните у имама.
      </p>
    </details>
  )
}
```

Подключение в `src/App.tsx`. Импорт:

```tsx
import { QazaInfo } from '@/components/QazaInfo'
```

И перед плавающей кнопкой «+» (перед строкой `{counters.length > 0 && (` с `<Button size="icon"`):

```tsx
<QazaInfo />
```

## Что можно сделать дальше

- **Резервная копия (экспорт/импорт JSON).** Самое полезное: localStorage стирается при очистке браузера, и прогресс пропадёт.
- **История:** когда и сколько восполнено, серия дней подряд.
- **Прогресс-бар** в каждом блоке: сколько сделано от начального числа.
- **Отмена последнего действия** (на случай случайного нажатия).
- **Синхронизация между телефоном и ноутбуком** через Supabase с входом по Google.
