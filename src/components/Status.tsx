import { Button } from '@/components/ui/button'
import { useT } from '@/i18n'

/** Загрузка или ошибка с кнопкой «Повторить». */
export function Status({ error, retry }: { error: boolean; retry: () => void }) {
  const t = useT()
  if (!error) return <p className="text-muted-foreground py-10 text-center">{t.loading}</p>
  return (
    <div className="flex flex-col items-center gap-3 py-10 text-center" role="alert">
      <p>{t.loadError}</p>
      <Button variant="outline" onClick={retry}>{t.retry}</Button>
    </div>
  )
}
