import { useState } from "react";

import { Button } from "@/components/ui/button";

const OPTIONS = [1, 2, 3, 5] as const;
const KEY = "qaza-daily-goal";

/** Показывает, за сколько дней всё восполнится при N каза в день по каждому намазу. */
export function DailyPlan({ total }: { total: number }) {
  // Выбор запоминаем в localStorage, чтобы не выбирать заново.
  const [perDay, setPerDay] = useState(
    () => Number(localStorage.getItem(KEY)) || 1,
  );
  // Дату «сегодня» берём один раз при первом рендере.
  const [today] = useState(() => new Date());
  const choose = (n: number) => {
    setPerDay(n);
    localStorage.setItem(KEY, String(n));
  };

  // 5 намазов в день × perDay каза за каждый
  const days = Math.ceil(total / (perDay * 5));
  const finishDate = new Date(today);
  finishDate.setDate(today.getDate() + days);
  const finish = finishDate.toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
      <span className="text-muted-foreground">
        Каза за каждый намаз в день:
      </span>
      {OPTIONS.map((n) => (
        <Button
          key={n}
          size="sm"
          variant={n === perDay ? "default" : "outline"}
          className="w-9 px-0"
          onClick={() => choose(n)}
        >
          {n}
        </Button>
      ))}
      <span className="w-full">
        Закончите примерно за <b className="tabular-nums">{days}</b> дн., к{" "}
        {finish}
      </span>
    </div>
  );
}
