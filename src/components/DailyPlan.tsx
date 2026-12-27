import { useState } from "react";

import { fill, formatDate, useT } from "@/i18n";
import { useSettings } from "@/store/settings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MAX_PER_DAY, useCounters } from "@/store/counters";

const PRESETS: readonly number[] = [1, 2, 3, 5, 10];

/** Цель «N каза в день за каждый намаз» и за сколько дней всё восполнится. */
export function DailyPlan() {
  const t = useT().qaza;
  const lang = useSettings((s) => s.lang);
  const counters = useCounters((s) => s.counters);
  const perDay = useCounters((s) => s.perDay);
  const setPerDay = useCounters((s) => s.setPerDay);

  // Черновик поля ввода — строка, чтобы можно было стереть число и набрать новое.
  // null = поле не редактируется, показываем текущее perDay.
  const [draft, setDraft] = useState<string | null>(null);
  // Дату «сегодня» берём один раз при первом рендере.
  const [today] = useState(() => new Date());

  const isPreset = PRESETS.includes(perDay);

  const commit = () => {
    if (draft !== null && draft !== "") setPerDay(Number(draft));
    setDraft(null);
  };

  // Каждый намаз восполняется параллельно, по perDay в день.
  // Значит, закончим, когда закроется самый большой блок.
  const days = Math.max(0, ...counters.map((c) => Math.ceil(c.count / perDay)));
  const finishDate = new Date(today);
  finishDate.setDate(today.getDate() + days);
  const finish = formatDate(finishDate, lang, true);

  return (
    <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
      <span className="text-muted-foreground">
        {t.perDay}
      </span>
      {PRESETS.map((n) => (
        <Button
          key={n}
          size="sm"
          variant={n === perDay && draft === null ? "default" : "outline"}
          className="w-9 px-0"
          onClick={() => {
            setPerDay(n);
            setDraft(null);
          }}
        >
          {n}
        </Button>
      ))}
      <Input
        type="number"
        inputMode="numeric"
        min={1}
        max={MAX_PER_DAY}
        placeholder={t.own}
        aria-label={t.ownLabel}
        value={draft ?? (isPreset ? "" : perDay)}
        onFocus={() => setDraft(isPreset ? "" : String(perDay))}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
          // Escape — отменить ввод (без blur, иначе onBlur сохранит старый черновик)
          if (e.key === "Escape") setDraft(null);
        }}
        className={`h-8 w-20 text-center tabular-nums ${
          !isPreset && draft === null
            ? "border-primary ring-primary/30 ring-2"
            : ""
        }`}
      />
      {days > 0 && (
        <span className="w-full">
          {fill(t.plan, {
            n: perDay * counters.filter((c) => c.count > 0).length,
            days,
            date: finish,
          })}
        </span>
      )}
    </div>
  );
}
