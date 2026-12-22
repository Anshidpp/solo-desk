import { cn } from '@/lib/utils'

const variants = {
  primary: 'bg-linear-to-br from-[#ffa070] to-primary-strong text-ink shadow-[0_4px_0_#a8431c,0_10px_18px_rgb(0_0_0/0.18)] active:shadow-[0_1px_0_#a8431c]',
  dark: 'bg-foreground text-background',
  outline: 'border border-border bg-card',
}

export function Button({ variant = 'primary', className, ...props }) {
  return <button type="button" className={cn('inline-flex shrink-0 min-h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-medium disabled:opacity-50', variants[variant], className)} {...props} />
}

export function Card({ className, ...props }) {
  return <div className={cn('glass rounded-3xl border p-5', className)} {...props} />
}

export function Input({ className, ...props }) {
  return <input className={cn('min-h-11 w-full rounded-xl border border-border bg-card px-3 text-base', className)} {...props} />
}

export function EmptyState({ icon: Icon, title, text }) {
  return (
    <Card className="flex flex-col items-center gap-2 py-12 text-center">
      {Icon && <span className="grid size-14 place-items-center rounded-full bg-primary/10"><Icon className="size-7 text-primary" aria-hidden /></span>}
      <h2 className="font-semibold">{title}</h2>
      <p className="max-w-xs text-sm text-muted-foreground">{text}</p>
    </Card>
  )
}
