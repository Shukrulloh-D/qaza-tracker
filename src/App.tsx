import { useState } from "react";
import { PlusIcon } from "lucide-react";
import { CounterCard } from "@/components/CounterCard";
import { CounterFormDialog } from "@/components/CounterFormDialog";
import { DeleteDialog } from "@/components/DeleteDialog";
import { Button } from "@/components/ui/button";
import { useCounters, type Counter } from "@/store/counters";
import { DailyPlan } from "@/components/DailyPlan";
import { QazaInfo } from "@/components/QazaInfo";
import { TodayProgress } from "@/components/TodayProgress";

const FIVE_PRAYERS = ["Бомдод", "Пешин", "Аср", "Шом", "Хуфтан"];

/** Какой диалог сейчас открыт. Одно состояние вместо нескольких boolean. */
type DialogState =
  | { type: "create" }
  | { type: "preset" }
  | { type: "rename"; counter: Counter }
  | { type: "delete"; counter: Counter }
  | null;

export default function App() {
  const { counters, add, rename, remove } = useCounters();
  const [dialog, setDialog] = useState<DialogState>(null);
  const close = () => setDialog(null);

  const total = counters.reduce((sum, c) => sum + c.count, 0);
  const formMode =
    dialog?.type === "create" ||
    dialog?.type === "preset" ||
    dialog?.type === "rename"
      ? dialog.type
      : "create";

  return (
    <div className="mx-auto flex min-h-dvh max-w-5xl flex-col px-4 pt-6 pb-28">
      <header className="mb-6">
        <h1 className="text-2xl font-bold">Каза намазы</h1>
        {counters.length > 0 && (
          <p className="text-muted-foreground mt-1">
            Всего осталось:{" "}
            <span className="text-foreground font-semibold tabular-nums">
              {total}
            </span>
          </p>
        )}
        {total > 0 && <DailyPlan />}
        <TodayProgress />
      </header>

      {counters.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
          <p className="text-muted-foreground max-w-xs">
            Создайте блок для каждого намаза и укажите, сколько пропущено.
            Нажимайте −1, когда восполнили, и +1, если пропустили ещё.
          </p>
          <div className="flex w-full max-w-xs flex-col gap-2">
            <Button size="lg" onClick={() => setDialog({ type: "preset" })}>
              Добавить 5 намазов
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => setDialog({ type: "create" })}
            >
              <PlusIcon /> Свой блок
            </Button>
          </div>
        </div>
      ) : (
        <main className="flex flex-wrap justify-center gap-4">
          {counters.map((counter) => (
            <div
              key={counter.id}
              className="w-full sm:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-2rem)/3)]"
            >
              <CounterCard
                counter={counter}
                onRename={() => setDialog({ type: "rename", counter })}
                onDelete={() => setDialog({ type: "delete", counter })}
              />
            </div>
          ))}
        </main>
      )}
      <QazaInfo />
      {counters.length > 0 && (
        <Button
          size="icon"
          onClick={() => setDialog({ type: "create" })}
          aria-label="Добавить блок"
          className="fixed right-5 bottom-[calc(1.25rem+env(safe-area-inset-bottom))] size-14 rounded-full shadow-lg [&_svg:not([class*='size-'])]:size-7"
        >
          <PlusIcon />
        </Button>
      )}

      <CounterFormDialog
        open={formMode === dialog?.type}
        onOpenChange={(open) => !open && close()}
        mode={formMode}
        initialName={dialog?.type === "rename" ? dialog.counter.name : ""}
        onSubmit={({ name, count }) => {
          if (dialog?.type === "create") add(name, count);
          if (dialog?.type === "preset")
            FIVE_PRAYERS.forEach((n) => add(n, count));
          if (dialog?.type === "rename") rename(dialog.counter.id, name);
        }}
      />

      <DeleteDialog
        name={dialog?.type === "delete" ? dialog.counter.name : null}
        onOpenChange={(open) => !open && close()}
        onConfirm={() => dialog?.type === "delete" && remove(dialog.counter.id)}
      />
    </div>
  );
}
