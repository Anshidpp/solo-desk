import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Button, Card, EmptyState, Input } from '@/components/ui'
import { RecordForm, Sheet } from '@/components/common'
import TaskBoard from '@/pages/tasks/TaskBoard'
import { list, remove, save, useLoad } from '@/services/crm'
import { formatDate, formatINR } from '@/utils/format'

const statuses = ['planning', 'not_started', 'in_progress', 'on_hold', 'review', 'completed', 'cancelled']
const control = 'min-h-11 w-full rounded-xl border border-border bg-card px-3 capitalize'

const loadAll = async () => {
  const [projects, clients, services, tasks] = await Promise.all(['projects', 'clients', 'services', 'tasks'].map((t) => list(t)))
  return { projects, clients, services, tasks }
}

export const fieldsFor = ({ clients, services }) => [
  { name: 'title', label: 'Project title', required: true },
  { name: 'client_id', label: 'Client', required: true, options: [['', 'Choose a client'], ...clients.map((c) => [c.id, c.name])] },
  { name: 'service_id', label: 'Service category', options: [['', 'None'], ...services.map((s) => [s.id, s.name])] },
  { name: 'description', label: 'Description', type: 'textarea' },
  { name: 'budget', label: 'Budget (₹)', type: 'number' },
  { name: 'start_date', label: 'Start date', type: 'date' }, { name: 'deadline', label: 'Deadline', type: 'date' },
  { name: 'priority', label: 'Priority', options: ['low', 'medium', 'high', 'urgent'] },
  { name: 'status', label: 'Status', options: statuses },
  { name: 'progress_override', label: 'Manual progress % (blank = from tasks)', type: 'number' },
  { name: 'notes', label: 'Notes', type: 'textarea' },
]

const progress = (p, tasks) => {
  const own = tasks.filter((t) => t.project_id === p.id)
  return p.progress_override ?? (own.length ? Math.round(own.filter((t) => t.status === 'completed').length * 100 / own.length) : 0)
}

function Summary({ p, data }) {
  const percent = progress(p, data.tasks)
  return (
    <Card className="space-y-1">
      <p className="font-semibold">{p.title}</p>
      <p className="text-sm text-muted-foreground">{data.clients.find((c) => c.id === p.client_id)?.name}</p>
      <p className="text-xs capitalize">{p.status.replace('_', ' ')} · {p.priority}{p.deadline && ` · due ${formatDate(p.deadline)}`}{p.budget != null && ` · ${formatINR(p.budget)}`}</p>
      <div className="h-2 rounded-full bg-border"><div className="h-2 rounded-full bg-primary" style={{ width: `${percent}%` }} /></div>
      <p className="text-xs">{percent}% complete</p>
    </Card>
  )
}

function Services({ items, reload }) {
  const [failure, setFailure] = useState('')
  const act = async (fn) => { try { await fn(); setFailure(''); await reload() } catch (e) { setFailure(e.message) } }
  return (
    <div className="space-y-2">
      {items.map((s) => (
        <div key={s.id} className="flex gap-2">
          <Input aria-label="Service name" defaultValue={s.name} onBlur={(e) => e.target.value !== s.name && act(() => save('services', { ...s, name: e.target.value.trim() }))} />
          <Button variant="outline" onClick={() => window.confirm(`Delete ${s.name}?`) && act(() => remove('services', s.id))}>Delete</Button>
        </div>
      ))}
      <RecordForm fields={[{ name: 'name', label: 'New service', required: true }]} onSave={async (v) => { await save('services', v); await reload() }} />
      {failure && <p className="text-sm text-red-600">{failure}</p>}
    </div>
  )
}

export function Projects() {
  const { data, error, reload } = useLoad(loadAll, 'projects')
  const [sheet, setSheet] = useState('')
  const [view, setView] = useState('cards')
  const [status, setStatus] = useState('')
  const [archived, setArchived] = useState(false)
  if (!data) return <p>{error || 'Loading…'}</p>
  const rows = data.projects.filter((p) => !!p.archived_at === archived && (!status || p.status === status))
  const item = (p) => <Link key={p.id} to={`/projects/${p.id}`} className="block"><Summary p={p} data={data} /></Link>

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Projects</h1>
        <div className="flex gap-2"><Button variant="outline" onClick={() => setSheet('services')}>Services</Button><Button onClick={() => setSheet('new')}>Add</Button></div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <select aria-label="Status" className={control} value={status} onChange={(e) => setStatus(e.target.value)}><option value="">All statuses</option>{statuses.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}</select>
        <select aria-label="View" className={control} value={view} onChange={(e) => setView(e.target.value)}>{['cards', 'list', 'kanban'].map((v) => <option key={v}>{v}</option>)}</select>
      </div>
      <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" checked={archived} onChange={(e) => setArchived(e.target.checked)} />Show archived</label>
      {rows.length === 0 && <EmptyState title="No projects" text={data.clients.length ? 'Tap Add to create one.' : 'Add a client first, then create a project.'} />}
      {view === 'kanban'
        ? statuses.filter((s) => rows.some((p) => p.status === s)).map((s) => <section key={s}><h2 className="mb-2 font-medium capitalize">{s.replace('_', ' ')}</h2><div className="grid gap-2 md:grid-cols-3">{rows.filter((p) => p.status === s).map(item)}</div></section>)
        : <div className={view === 'cards' ? 'grid gap-3 md:grid-cols-2 lg:grid-cols-3' : 'space-y-2'}>{rows.map(item)}</div>}
      {sheet === 'new' && <Sheet title="New project" onClose={() => setSheet('')}>
        <RecordForm fields={fieldsFor(data)} initial={{ priority: 'medium' }} onSave={async (v) => { await save('projects', v); setSheet(''); await reload() }} />
      </Sheet>}
      {sheet === 'services' && <Sheet title="Service categories" onClose={() => setSheet('')}><Services items={data.services} reload={reload} /></Sheet>}
    </div>
  )
}

export function ProjectDetail() {
  const { id } = useParams()
  const { data, error, reload } = useLoad(loadAll, id)
  const milestones = useLoad(() => list('project_milestones', { project_id: id }), `m${id}`)
  const [editing, setEditing] = useState(false)
  const [failure, setFailure] = useState('')
  const p = data?.projects.find((x) => x.id === id)
  if (!p) return <p>{error || (data ? 'Project not found.' : 'Loading…')}</p>
  const act = async (fn) => { try { await fn(); setFailure(''); await reload(); await milestones.reload() } catch (e) { setFailure(e.message) } }

  return (
    <div className="space-y-4">
      <Link to="/projects" className="inline-flex min-h-11 items-center underline">← Projects</Link>
      <Summary p={p} data={data} />
      {p.description && <p className="whitespace-pre-wrap text-sm">{p.description}</p>}
      {p.notes && <p className="whitespace-pre-wrap text-sm text-muted-foreground">{p.notes}</p>}
      <div className="flex gap-2">
        <Button onClick={() => setEditing(true)}>Edit</Button>
        <Button variant="outline" onClick={() => act(() => save('projects', { ...p, archived_at: p.archived_at ? null : new Date().toISOString() }))}>{p.archived_at ? 'Restore' : 'Archive'}</Button>
      </div>
      {failure && <p role="alert" className="text-red-600">{failure}</p>}
      <Card className="space-y-2">
        <h2 className="font-semibold">Milestones</h2>
        {milestones.data?.map((m) => (
          <label key={m.id} className="flex min-h-11 items-center gap-3 text-sm">
            <input type="checkbox" className="size-5" checked={!!m.completed_at} onChange={() => act(() => save('project_milestones', { ...m, completed_at: m.completed_at ? null : new Date().toISOString() }))} />
            {m.title}{m.due_date && ` · ${formatDate(m.due_date)}`}
          </label>
        ))}
        <RecordForm fields={[{ name: 'title', label: 'New milestone', required: true }, { name: 'due_date', label: 'Due date', type: 'date' }]}
          onSave={async (v) => { await save('project_milestones', { ...v, project_id: id }); await milestones.reload() }} />
      </Card>
      <TaskBoard projectId={id} milestones={milestones.data} onChange={reload} />
      {editing && <Sheet title="Edit project" onClose={() => setEditing(false)}>
        <RecordForm fields={fieldsFor(data)} initial={p} onSave={async (v) => { await save('projects', v); setEditing(false); await reload() }} />
      </Sheet>}
    </div>
  )
}
