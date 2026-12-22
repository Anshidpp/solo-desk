import { Link } from 'react-router-dom'
import { format } from 'date-fns'
import { CheckSquare, FolderKanban, UserPlus, Users } from 'lucide-react'
import { Card } from '@/components/ui'
import { list, useLoad } from '@/services/crm'
import { formatDate } from '@/utils/format'
import { cn } from '@/lib/utils'

const load = async () => {
  const [clients, leads, projects, tasks] = await Promise.all(['clients', 'leads', 'projects', 'tasks'].map((t) => list(t)))
  return { clients, leads, projects, tasks }
}

export default function Dashboard() {
  const { data, error } = useLoad(load, 'home')
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
  const open = data?.tasks.filter((t) => t.status !== 'completed') ?? []
  const due = open.filter((t) => t.due_date).sort((a, b) => a.due_date.localeCompare(b.due_date)).slice(0, 5)

  const week = [6, 5, 4, 3, 2, 1, 0].map((n) => {
    const day = new Date()
    day.setDate(day.getDate() - n)
    const key = format(day, 'yyyy-MM-dd')
    return [format(day, 'EEE'), data?.tasks.filter((t) => t.completed_at && format(new Date(t.completed_at), 'yyyy-MM-dd') === key).length ?? 0]
  })
  const most = Math.max(1, ...week.map(([, n]) => n))

  const stats = [
    ['Active projects', data?.projects.filter((p) => !p.archived_at && !['completed', 'cancelled'].includes(p.status)).length, FolderKanban, '/projects'],
    ['Pending tasks', data && open.length, CheckSquare, '/tasks'],
    ['Active clients', data?.clients.filter((c) => c.status === 'active').length, Users, '/clients'],
    ['Open leads', data?.leads.filter((l) => !['won', 'lost'].includes(l.status)).length, UserPlus, '/leads'],
  ]

  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm text-muted-foreground">{format(new Date(), 'EEEE, dd/MM/yyyy')}</p>
        <h1 className="text-3xl font-semibold tracking-tight">{greeting}</h1>
      </div>
      {error && <p role="alert" className="text-red-600">{error}</p>}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(([label, value, Icon, to], i) => (
          <Link key={label} to={to}>
            <Card className={cn('h-full p-4', i === 0 && 'border-transparent bg-linear-to-br from-primary to-primary-strong text-ink')}>
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm">{label}</p>
                <Icon className="size-5 shrink-0" aria-hidden />
              </div>
              <p className="mt-3 text-3xl font-semibold">{value ?? '…'}</p>
            </Card>
          </Link>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-2 md:max-w-md">
        {[['New lead', '/leads'], ['Clients', '/clients'], ['Tasks', '/tasks']].map(([label, to], i) => (
          <Link key={to} to={to} className={cn('grid min-h-12 place-items-center rounded-full text-sm font-medium', i === 0 ? 'bg-foreground text-background' : 'border border-border bg-card')}>{i === 0 ? 'Leads' : label}</Link>
        ))}
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
      <Card>
        <h2 className="font-semibold">Tasks completed, last 7 days</h2>
        <div className="mt-3 flex h-36 items-end gap-2">
          {week.map(([day, n]) => (
            <div key={day} className="flex h-full flex-1 flex-col items-center justify-end gap-1 text-xs">
              <span>{n}</span>
              <div className="w-full rounded-t-lg bg-linear-to-b from-[#ffb58f] to-primary-strong" style={{ height: `${Math.max(3, (n / most) * 70)}%` }} />
              <span className="text-muted-foreground">{day}</span>
            </div>
          ))}
        </div>
      </Card>
      <Card>
        <h2 className="mb-2 font-semibold">Upcoming deadlines</h2>
        {data && due.length === 0 && <p className="text-sm text-muted-foreground">Nothing due. Add due dates to tasks to see them here.</p>}
        {due.map((t) => (
          <Link key={t.id} to="/tasks" className="flex min-h-12 items-center justify-between gap-3 border-t border-border text-sm">
            <span>{t.title}</span>
            <span className={cn('shrink-0', t.due_date < format(new Date(), 'yyyy-MM-dd') ? 'font-semibold text-red-600' : 'text-muted-foreground')}>{formatDate(t.due_date)}</span>
          </Link>
        ))}
      </Card>
      </div>
    </div>
  )
}
