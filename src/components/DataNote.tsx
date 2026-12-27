import type { ReactNode } from 'react'

export const DataNote = ({ children }: { children: ReactNode }) => (
  <p className="text-muted-foreground mb-5 max-w-2xl text-sm">{children}</p>
)
