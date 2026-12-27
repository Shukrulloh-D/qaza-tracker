import { FlameIcon } from "lucide-react";

import { useT } from "@/i18n";
import { dayKey, useCounters, type DoneLog } from "@/store/counters";

/** Сколько дней подряд (до сегодня включительно) было хоть одно восполнение. */
function getStreak(log: DoneLog) {
  const day = new Date();
  // Если сегодня ещё ничего не сделано, серия не сгорает — считаем со вчера.
  if (!log[dayKey(day)]) day.setDate(day.getDate() - 1);
  let streak = 0;
  while (log[dayKey(day)]) {
    streak++;
    day.setDate(day.getDate() - 1);
  }
  return streak;
}

/** «Сегодня восполнено 7 из 10» + полоска прогресса + серия дней. */
export function TodayProgress() {
  const t = useT().qaza;
  const counters = useCounters((s) => s.counters);
  const perDay = useCounters((s) => s.perDay);
  const log = useCounters((s) => s.log);

  const doneToday = log[dayKey()] ?? 0;
  // Цель — perDay за каждый ещё не закрытый намаз.
  const goal = perDay * counters.filter((c) => c.count > 0).length;
  const percent = goal > 0 ? Math.min(100, (doneToday / goal) * 100) : 100;
  const reached = goal > 0 && doneToday >= goal;
  const streak = getStreak(log);

  if (goal === 0 && doneToday === 0) return null;

  return (
    <div className="bg-card mt-4 rounded-xl border p-4 text-sm">
      <div className="flex items-center justify-between gap-2">
        <span>
          {t.todayDone}{" "}
          <b className="tabular-nums">{doneToday}</b>
          {goal > 0 && (
            <span className="text-muted-foreground tabular-nums"> {t.of} {goal}</span>
          )}
          {reached && <span className="ml-2 text-green-600">✓ {t.goalDone}</span>}
        </span>
        {streak > 0 && (
          <span
            className="flex items-center gap-1 font-semibold text-orange-500 tabular-nums"
            title={t.streak}
          >
            <FlameIcon className="size-4" /> {streak} {t.days}
          </span>
        )}
      </div>
      <div className="bg-muted mt-2 h-2 overflow-hidden rounded-full">
        <div
          className={`h-full rounded-full transition-all ${reached ? "bg-green-600" : "bg-primary"}`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
