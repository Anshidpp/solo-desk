import { useState } from 'react'
import { format } from 'date-fns'
import { Button, Card, EmptyState, Input } from '@/components/ui'
import { RecordForm, Sheet } from '@/components/common'
import { list, remove, save, useLoad } from '@/services/crm'
import { formatDate } from '@/utils/format'

const statuses = ['todo', 'in_progress', 'review', 'completed']
const priorities = ['low', 'medium', 'high', 'urgent']
const control = 'min-h-11 rounded-xl border border-border bg-card px-3 capitalize'
const label = (s) => s.replace('_', ' ')

function Subtasks({ taskId }) {
  const { data, error, reload } = useLoad(() => list('subtasks', { task_id: taskId }), taskId)
  const [failure, setFailure] = useState('')
  const act = async (fn) => { try { await fn(); setFailure(''); await reload() } catch (e) { setFailure(e.message) } }
  return (
    <section className="mt-4 space-y-1">
      <h3 className="font-semibold">Checklist</h3>
      {data?.map((s) => (
        <label key={s.id} className="flex min-h-11 items-center gap-3 text-sm">
          <input type="checkbox" className="size-5" checked={s.is_done} onChange={() => act(() => save('subtasks', { ...s, is_done: !s.is_done }))} />
          <span className="flex-1">{s.title}</span>
          <button type="button" className="min-h-11 px-2 underline" onClick={() => act(() => remove('subtasks', s.id))}>Remove</button>
        </label>
      ))}
      <RecordForm fields={[{ name: 'title', label: 'New checklist item', required: true }]} onSave={async (v) => { await save('subtasks', { ...v, task_id: taskId }); await reload() }} />
      {(error || failure) && <p className="text-sm text-red-600">{error || failure}</p>}
    </section>
  )
}

export default function TaskBoard({ projectId, projects = [], milestones = [], onChange }) {
  const { data, error, loading, reload } = useLoad(() => list('tasks', projectId ? { project_id: projectId } : {}), projectId ?? 'all')
  const [task, setTask] = useState(null)
  const [board, setBoard] = useState(false)
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const [priority, setPriority] = useState('')
  const [failure, setFailure] = useState('')
  const today = format(new Date(), 'yyyy-MM-dd')

  const refresh = async () => { await reload(); onChange?.() }
  const store = (t) => save('tasks', { ...t, completed_at: t.status === 'completed' ? t.completed_at ?? new Date().toISOString() : null })
  const act = async (fn) => { try { await fn(); setFailure(''); await refresh() } catch (e) { setFailure(e.message) } }

  const fields = [
    { name: 'title', label: 'Task title', required: true }, { name: 'description', label: 'Description', type: 'textarea' },
    projectId
      ? { name: 'milestone_id', label: 'Milestone', options: [['', 'None'], ...milestones.map((m) => [m.id, m.title])] }
      : { name: 'project_id', label: 'Project', options: [['', 'None'], ...projects.map((p) => [p.id, p.title])] },
    { name: 'priority', label: 'Priority', options: priorities }, { name: 'status', label: 'Status', options: statuses },
    { name: 'due_date', label: 'Due date', type: 'date' },
  ]

  const rows = (data ?? []).filter((t) => (!status || t.status === status) && (!priority || t.priority === priority) && t.title.toLowerCase().includes(query.toLowerCase()))

  const card = (t) => (
    <Card key={t.id} className="space-y-2">
      <button type="button" className="min-h-11 w-full text-left" onClick={() => setTask(t)}>
        <p className={t.status === 'completed' ? 'line-through' : 'font-medium'}>{t.title}</p>
        <p className="text-xs capitalize text-muted-foreground">{t.priority}{t.due_date && ` · due ${formatDate(t.due_date)}`}</p>
        {t.due_date < today && t.due_date && t.status !== 'completed' && <p className="text-xs font-semibold text-red-600">Overdue</p>}
      </button>
      <select aria-label={`Status of ${t.title}`} className={`${control} w-full`} value={t.status} onChange={(e) => act(() => store({ ...t, status: e.target.value }))}>
        {statuses.map((s) => <option key={s} value={s}>{label(s)}</option>)}
      </select>
    </Card>
  )

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-xl font-semibold">Tasks</h2>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setBoard(!board)}>{board ? 'List' : 'Board'}</Button>
          <Button onClick={() => setTask({ priority: 'medium', project_id: projectId })}>Add task</Button>
        </div>
      </div>
      <Input placeholder="Search tasks" value={query} onChange={(e) => setQuery(e.target.value)} />
      <div className="grid grid-cols-2 gap-2">
        {[['All statuses', statuses, status, setStatus], ['All priorities', priorities, priority, setPriority]].map(([all, options, value, set]) => (
          <select key={all} aria-label={all} className={control} value={value} onChange={(e) => set(e.target.value)}>
            <option value="">{all}</option>
            {options.map((o) => <option key={o} value={o}>{label(o)}</option>)}
          </select>
        ))}
      </div>
      {loading && <p>Loading…</p>}
      {(error || failure) && <p role="alert" className="text-red-600">{error || failure}</p>}
      {data && rows.length === 0 && <EmptyState title="No tasks" text="Add a task or change the filters." />}
      {board ? (
        <div className="grid gap-3 lg:grid-cols-4">
          {statuses.map((s) => <div key={s} className="space-y-2"><h3 className="font-medium capitalize">{label(s)} ({rows.filter((t) => t.status === s).length})</h3>{rows.filter((t) => t.status === s).map(card)}</div>)}
        </div>
      ) : <div className="space-y-2">{rows.map(card)}</div>}
      {task && <Sheet title={task.id ? 'Edit task' : 'New task'} onClose={() => setTask(null)}>
        <RecordForm fields={fields} initial={task} onSave={async (v) => {
          await store({ ...v, milestone_id: v.project_id === task.project_id ? v.milestone_id : null })
          setTask(null); await refresh()
        }} />
        {task.id && <>
          <Subtasks taskId={task.id} />
          <Button variant="outline" className="mt-3" onClick={() => window.confirm('Delete this task?') && act(async () => { await remove('tasks', task.id); setTask(null) })}>Delete task</Button>
        </>}
      </Sheet>}
    </section>
  )
}
