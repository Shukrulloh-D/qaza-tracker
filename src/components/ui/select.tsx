import * as React from 'react'

import { cn } from '@/lib/utils'

/** Обычный <select>: на телефоне открывает удобный системный список. */
export function Select({ className, ...props }: React.ComponentProps<'select'>) {
  return (
    <select
      className={cn(
        'border-input bg-card focus-visible:border-ring focus-visible:ring-ring/50 h-11 w-full rounded-md border px-3 text-base outline-none focus-visible:ring-[3px] md:text-sm',
        className,
      )}
      {...props}
    />
  )
}
