import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'

export const toast = (text) => window.dispatchEvent(new CustomEvent('toast', { detail: text }))

export function Toaster() {
  const [text, setText] = useState('')
  useEffect(() => {
    let timer
    const show = (e) => { setText(e.detail); clearTimeout(timer); timer = setTimeout(() => setText(''), 3000) }
    window.addEventListener('toast', show)
    return () => { window.removeEventListener('toast', show); clearTimeout(timer) }
  }, [])
  return <div role="status" className="fixed inset-x-4 bottom-24 z-50 mx-auto max-w-sm md:bottom-6">{text && <p className="rounded-xl bg-foreground px-4 py-3 text-sm text-background shadow-lg">{text}</p>}</div>
}

const tones = { active: 'bg-success/15', in_progress: 'bg-primary/20', completed: 'bg-success/15' }
export const Badge = ({ status }) => <span className={cn('inline-block rounded-md px-2 py-0.5 text-xs font-medium capitalize', tones[status] ?? 'bg-border')}>{status.replace('_', ' ')}</span>

export const Avatar = ({ name, className }) => <span aria-hidden className={cn('grid size-10 shrink-0 place-items-center rounded-full bg-primary/15 text-sm font-semibold uppercase', className)}>{name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('')}</span>

export const Skeleton = () => <div aria-label="Loading" className="animate-pulse space-y-2">{[1, 2, 3, 4].map((i) => <div key={i} className="h-16 rounded-xl bg-border" />)}</div>
