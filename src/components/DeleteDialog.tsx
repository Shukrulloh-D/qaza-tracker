import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { fill, useT } from '@/i18n'

type Props = {
  name: string | null
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
}

export function DeleteDialog({ name, onOpenChange, onConfirm }: Props) {
  const t = useT()
  return (
    <Dialog open={name !== null} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{fill(t.qaza.deleteTitle, { name: name ?? '' })}</DialogTitle>
          <DialogDescription>{t.qaza.deleteText}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" size="lg" onClick={() => onOpenChange(false)}>
            {t.cancel}
          </Button>
          <Button
            variant="destructive"
            size="lg"
            onClick={() => {
              onConfirm()
              onOpenChange(false)
            }}
          >
            {t.remove}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
