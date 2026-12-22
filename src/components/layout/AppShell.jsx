import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { Menu, Moon, Sun, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useTheme } from '@/context/ThemeContext'
import { mainNav, moreNav } from './nav'

const rowClass = ({ isActive }) => cn('flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium', isActive ? 'bg-primary text-ink' : 'text-muted-foreground')
const tabClass = (active) => cn('flex min-h-14 flex-col items-center justify-center gap-1 text-xs', active ? 'font-semibold text-foreground [&>svg]:text-primary' : 'text-muted-foreground')

function Links({ items }) {
  return items.map(({ to, label, icon: Icon }) => (
    <NavLink key={to} to={to} end={to === '/'} className={rowClass}>
      <Icon className="size-5" aria-hidden />{label}
    </NavLink>
  ))
}

export default function AppShell() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const { theme, toggle } = useTheme()
  useEffect(() => setOpen(false), [pathname])
  const inMore = moreNav.some((n) => pathname.startsWith(n.to))

  return (
    <div className="min-h-dvh md:pl-60">
      <aside className="fixed inset-y-0 left-0 hidden w-60 space-y-1 overflow-y-auto border-r border-border bg-card p-3 md:block">
        <p className="px-3 py-3 text-lg font-bold">SoloDesk</p>
        <Links items={[...mainNav, ...moreNav]} />
      </aside>

      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-card px-4 py-2 pt-[max(0.5rem,env(safe-area-inset-top))]">
        <span className="font-bold md:invisible">SoloDesk</span>
        <button type="button" onClick={toggle} aria-label="Switch theme" className="grid size-11 place-items-center rounded-full border border-border">
          {theme === 'dark' ? <Sun className="size-5" /> : <Moon className="size-5" />}
        </button>
      </header>

      <main className="mx-auto max-w-6xl p-4 pb-28 md:p-6">
        <Outlet />
      </main>

      {open && (
        <div className="fixed inset-0 z-30 flex items-end bg-black/40 md:hidden" onClick={() => setOpen(false)}>
          <div className="max-h-[80dvh] w-full overflow-y-auto rounded-t-3xl bg-card p-4 pb-[max(1rem,env(safe-area-inset-bottom))]" onClick={(e) => e.stopPropagation()}>
            <div className="mb-2 flex items-center justify-between">
              <h2 className="font-semibold">More</h2>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="grid size-11 place-items-center"><X className="size-5" /></button>
            </div>
            <div className="grid grid-cols-2 gap-1"><Links items={moreNav} /></div>
          </div>
        </div>
      )}

      <nav className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-border bg-card pb-[env(safe-area-inset-bottom)] md:hidden">
        {mainNav.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => tabClass(isActive)}>
            <Icon className="size-5" aria-hidden />{label}
          </NavLink>
        ))}
        <button type="button" onClick={() => setOpen(true)} className={tabClass(inMore)}>
          <Menu className="size-5" aria-hidden />More
        </button>
      </nav>
    </div>
  )
}
