import type { ReactNode } from 'react'
import { BookOpenIcon, ClockIcon, HouseIcon, LayoutGridIcon, ListChecksIcon } from 'lucide-react'
import { NavLink } from 'react-router'

import { useT } from '@/i18n'
import { cn } from '@/lib/utils'

const TABS = [
  { to: '/', key: 'home', icon: HouseIcon },
  { to: '/prayer', key: 'prayer', icon: ClockIcon },
  { to: '/quran', key: 'quran', icon: BookOpenIcon },
  { to: '/qaza', key: 'qaza', icon: ListChecksIcon },
  { to: '/more', key: 'more', icon: LayoutGridIcon },
] as const

/** Каркас: на телефоне вкладки снизу, на широком экране сверху. */
export function Layout({ children }: { children: ReactNode }) {
  const t = useT()
  return (
    <div className="mx-auto flex min-h-dvh max-w-5xl flex-col px-4 pt-[calc(1.25rem+env(safe-area-inset-top))] pb-[calc(6rem+env(safe-area-inset-bottom))] md:pt-24 md:pb-12">
      <main className="flex flex-1 flex-col">{children}</main>
      <nav className="bg-card/95 fixed inset-x-0 bottom-0 z-40 border-t pb-[env(safe-area-inset-bottom)] backdrop-blur md:top-0 md:bottom-auto md:border-t-0 md:border-b md:pb-0">
        <div className="mx-auto grid max-w-5xl grid-cols-5 md:flex md:gap-1 md:px-4 md:py-3">
          {TABS.map(({ to, key, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cn(
                  'text-muted-foreground flex flex-col items-center gap-1 py-2.5 text-xs font-medium transition-colors md:flex-row md:gap-2 md:rounded-lg md:px-4 md:py-2 md:text-sm md:hover:bg-accent',
                  isActive && 'text-primary md:bg-accent',
                )
              }
            >
              <Icon className="size-5" />
              {t.nav[key]}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
