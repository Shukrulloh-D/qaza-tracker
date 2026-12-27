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
import { useT } from "@/i18n";

const FIVE_PRAYERS = ["fajr", "dhuhr", "asr", "maghrib", "isha"] as const;

/** Какой диалог сейчас открыт. Одно состояние вместо нескольких boolean. */
type DialogState =
  | { type: "create" }
  | { type: "preset" }
  | { type: "rename"; counter: Counter }
  | { type: "delete"; counter: Counter }
  | null;

export default function QazaPage() {
  const t = useT();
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
    <div className="flex flex-1 flex-col pb-16">
      <header className="mb-6">
        <h1 className="text-2xl font-bold">{t.qaza.title}</h1>
        {counters.length > 0 && (
          <p className="text-muted-foreground mt-1">
            {t.qaza.totalLeft}:{" "}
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
            {t.qaza.empty}
          </p>
          <div className="flex w-full max-w-xs flex-col gap-2">
            <Button size="lg" onClick={() => setDialog({ type: "preset" })}>
              {t.qaza.addFive}
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => setDialog({ type: "create" })}
            >
              <PlusIcon /> {t.qaza.ownBlock}
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap justify-center gap-4">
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
        </div>
      )}
      <QazaInfo />
      {counters.length > 0 && (
        <Button
          size="icon"
          onClick={() => setDialog({ type: "create" })}
          aria-label={t.qaza.addBlock}
          className="fixed right-5 bottom-[calc(5.25rem+env(safe-area-inset-bottom))] md:bottom-5 size-14 rounded-full shadow-lg [&_svg:not([class*='size-'])]:size-7"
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
            FIVE_PRAYERS.forEach((p) => add(t.prayers[p], count));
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
