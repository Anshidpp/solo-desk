import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { Menu, Moon, Sun } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useTheme } from '@/context/ThemeContext'
import { Toaster } from '@/components/ui/feedback'
import { Sheet } from '@/components/common'
import { mainNav, moreNav } from './nav'

const rowClass = ({ isActive }) => cn('flex min-h-11 items-center gap-3 rounded-full px-4 text-sm font-medium', isActive ? 'bg-primary text-ink shadow-sm' : 'text-muted-foreground hover:bg-background')
const tabClass = (active) => cn('flex min-h-14 flex-col items-center justify-center gap-1 rounded-2xl text-xs', active ? 'bg-primary/15 font-semibold text-foreground [&>svg]:text-primary' : 'text-muted-foreground')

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
      <aside className="fixed inset-y-0 left-0 hidden w-60 space-y-1 overflow-y-auto border-r glass p-3 md:block">
        <p className="flex items-center gap-2 px-2 py-3 text-lg font-bold"><span className="grid size-9 place-items-center rounded-full bg-primary text-ink">S</span>SoloDesk</p>
        <Links items={[...mainNav, ...moreNav]} />
      </aside>

      <header className="sticky top-0 z-10 flex items-center justify-between border-b glass px-4 py-2 pt-[max(0.5rem,env(safe-area-inset-top))]">
        <span className="font-bold md:invisible">SoloDesk</span>
        <button type="button" onClick={toggle} aria-label="Switch theme" className="grid size-11 place-items-center rounded-full border border-border">
          {theme === 'dark' ? <Sun className="size-5" /> : <Moon className="size-5" />}
        </button>
      </header>

      <main className="mx-auto max-w-6xl p-4 pb-28 md:p-6">
        <Outlet />
        <Toaster />
      </main>

      {open && <Sheet title="More" onClose={() => setOpen(false)}><div className="grid grid-cols-2 gap-1"><Links items={moreNav} /></div></Sheet>}

      <nav className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 gap-1 rounded-t-3xl border-t glass px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-4px_20px_rgb(0_0_0/0.06)] md:hidden">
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
