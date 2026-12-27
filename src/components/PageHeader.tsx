import type { ReactNode } from 'react'
import { ArrowLeftIcon } from 'lucide-react'
import { Link } from 'react-router'

import { Button } from '@/components/ui/button'
import { useT } from '@/i18n'

type Props = { title: string; subtitle?: ReactNode; back?: string; children?: ReactNode }

export function PageHeader({ title, subtitle, back, children }: Props) {
  const t = useT()
  return (
    <header className="mb-5 flex items-center gap-2">
      {back && (
        <Button asChild variant="ghost" size="icon" className="-ml-2">
          <Link to={back} aria-label={t.back}>
            <ArrowLeftIcon className="size-5" />
          </Link>
        </Button>
      )}
      <div className="min-w-0 flex-1">
        <h1 className="text-2xl font-bold text-balance">{title}</h1>
        {subtitle && <p className="text-muted-foreground text-sm">{subtitle}</p>}
      </div>
      {children}
    </header>
  )
}
