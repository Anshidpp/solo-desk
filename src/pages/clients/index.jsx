import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Mail, MessageCircle, MoreHorizontal, Phone, Plus } from 'lucide-react'
import { Button, Card, EmptyState, Input } from '@/components/ui'
import { Avatar, Badge, Skeleton, toast } from '@/components/ui/feedback'
import { RecordForm, Sheet } from '@/components/common'
import History, { InteractionSheet } from '@/components/common/History'
import { fieldsFor } from '@/pages/projects'
import { list, save, useLoad } from '@/services/crm'
import { formatDate, formatINR } from '@/utils/format'

const statuses = ['active', 'inactive', 'completed', 'archived']
const f = (name, label, placeholder, type, section) => ({ name, label, placeholder, type, section })
const fields = [
  { ...f('name', 'Client name', 'e.g. Anjali Nair', 'text', 'Contact'), required: true },
  f('email', 'Email', 'name@company.com', 'email'), f('phone', 'Phone', '+91 98765 43210', 'tel'), f('whatsapp', 'WhatsApp', 'With country code', 'tel'),
  f('company', 'Company', 'Company name', 'text', 'Company'), f('category', 'Business category', 'e.g. Retail'), f('website', 'Website', 'https://'), f('gstin', 'GSTIN', 'If registered'), f('address', 'Address', '', 'textarea'),
  { name: 'status', label: 'Status', options: statuses, section: 'Relationship' }, f('source', 'Source', 'e.g. Referral'), f('notes', 'Notes', 'Anything worth remembering', 'textarea'),
]
const select = 'min-h-11 min-w-0 rounded-xl border border-border bg-card px-3 text-sm capitalize'
const ongoing = (p) => !p.archived_at && !['completed', 'cancelled'].includes(p.status)
const item = 'block min-h-11 w-full px-4 py-3 text-left text-sm hover:bg-background'

function Menu({ children }) {
  const ref = useRef(null)
  useEffect(() => {
    const dismiss = (e) => { if (e.key === 'Escape' || (e.type === 'pointerdown' && !ref.current.contains(e.target))) ref.current.open = false }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('keydown', dismiss)
    return () => { document.removeEventListener('pointerdown', dismiss); document.removeEventListener('keydown', dismiss) }
  }, [])
  return (
    <details ref={ref} className="relative" onClick={(e) => e.target.closest('a,button') && (ref.current.open = false)}>
      <summary aria-label="More actions" className="grid size-11 cursor-pointer list-none place-items-center rounded-xl border border-border bg-card"><MoreHorizontal className="size-5" /></summary>
      <div className="glass absolute right-0 z-20 w-44 overflow-hidden rounded-xl border shadow-lg">{children}</div>
    </details>
  )
}

function ClientSheet({ client, onClose, onSaved }) {
  return (
    <Sheet title={client.id ? 'Edit client' : 'New client'} onClose={onClose}>
      <RecordForm fields={fields} initial={client} onCancel={onClose} onSave={async (v) => { await save('clients', v); toast('Client saved'); onClose(); await onSaved() }} />
    </Sheet>
  )
}

const archive = async (c, reload) => {
  const restore = c.status === 'archived'
  if (!restore && !window.confirm(`Archive ${c.name}?`)) return
  try {
    await save('clients', { ...c, status: restore ? 'active' : 'archived' })
    toast(restore ? 'Client restored' : 'Client archived')
    await reload()
  } catch (e) { toast(`Failed: ${e.message}`) }
}

export function Clients() {
  const { data, error, reload } = useLoad(async () => {
    const [clients, projects] = await Promise.all([list('clients'), list('projects')])
    return { clients, projects }
  }, 'clients')
  const [saved] = useState(() => JSON.parse(sessionStorage.getItem('clientList') || 'null'))
  const [filters, setFilters] = useState(saved?.filters ?? { q: '', status: '', category: '', sort: 'newest' })
  const [page, setPage] = useState(saved?.page ?? 1)
  useEffect(() => sessionStorage.setItem('clientList', JSON.stringify({ filters, page })), [filters, page])
  const [editing, setEditing] = useState(null)
  const set = (key, value) => { setFilters({ ...filters, [key]: value }); setPage(1) }
  const all = data?.clients ?? []
  const count = (id) => data.projects.filter((p) => p.client_id === id).length
  const busy = new Set(data?.projects.filter(ongoing).map((p) => p.client_id))
  const rows = all
    .filter((c) => (!filters.status || c.status === filters.status) && (!filters.category || c.category === filters.category) && [c.name, c.email, c.company].join(' ').toLowerCase().includes(filters.q.toLowerCase()))
    .sort((a, b) => filters.sort === 'name' ? a.name.localeCompare(b.name) : (filters.sort === 'oldest' ? 1 : -1) * a.created_at.localeCompare(b.created_at))
  const pages = Math.max(1, Math.ceil(rows.length / 10))
  const current = Math.min(page, pages)
  const filtered = filters.q || filters.status || filters.category
  const actions = (c) => (
    <Menu>
      <Link className={item} to={`/clients/${c.id}`}>View</Link>
      <button type="button" className={item} onClick={() => setEditing(c)}>Edit</button>
      <button type="button" className={item} onClick={() => archive(c, reload)}>{c.status === 'archived' ? 'Restore' : 'Archive'}</button>
    </Menu>
  )

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div><h1 className="text-2xl font-semibold">Clients</h1><p className="text-sm text-muted-foreground">Your contacts and their work.</p></div>
        <Button onClick={() => setEditing({})}><Plus className="size-4" />Add client</Button>
      </div>
      {error && <p role="alert" className="text-red-600">{error}</p>}
      {!data && !error && <Skeleton />}
      {data && <>
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border md:grid-cols-4">
          {[['Total', all.length], ['Active', all.filter((c) => c.status === 'active').length], ['Inactive', all.filter((c) => c.status === 'inactive').length], ['With ongoing projects', busy.size]].map(([k, v]) => (
            <div key={k} className="bg-card p-3"><dt className="text-xs text-muted-foreground">{k}</dt><dd className="text-xl font-semibold">{v}</dd></div>
          ))}
        </dl>
        <div className="grid grid-cols-3 gap-2 md:grid-cols-[1fr_auto_auto_auto]">
          <Input className="col-span-3 md:col-span-1" aria-label="Search clients" placeholder="Search name, email or company" value={filters.q} onChange={(e) => set('q', e.target.value)} />
          <select aria-label="Status" className={select} value={filters.status} onChange={(e) => set('status', e.target.value)}><option value="">All statuses</option>{statuses.map((s) => <option key={s} value={s}>{s}</option>)}</select>
          <select aria-label="Category" className={select} value={filters.category} onChange={(e) => set('category', e.target.value)}><option value="">All categories</option>{[...new Set(all.map((c) => c.category).filter(Boolean))].map((s) => <option key={s}>{s}</option>)}</select>
          <select aria-label="Sort" className={select} value={filters.sort} onChange={(e) => set('sort', e.target.value)}>{['newest', 'oldest', 'name'].map((s) => <option key={s}>{s}</option>)}</select>
        </div>
        {filtered && <p className="text-sm">{rows.length} matching <button type="button" className="min-h-11 px-2 underline" onClick={() => setFilters({ q: '', status: '', category: '', sort: filters.sort })}>Clear filters</button></p>}
        {rows.length === 0 && <EmptyState title={all.length ? 'No matching clients' : 'No clients yet'} text={all.length ? 'Try clearing the filters.' : 'Tap Add client to create your first one.'} />}
        {rows.length > 0 && <ul className="divide-y divide-border rounded-2xl border border-border bg-card">
          {rows.slice((current - 1) * 10, current * 10).map((c) => (
            <li key={c.id} className="flex items-center gap-3 p-3 hover:bg-background md:grid md:grid-cols-[2.5rem_2fr_2fr_1fr_1fr_auto]">
              <Avatar name={c.name} />
              <div className="min-w-0 flex-1">
                <Link to={`/clients/${c.id}`} className="block truncate font-medium hover:underline">{c.name}</Link>
                <p className="truncate text-xs text-muted-foreground">{c.company}</p>
                <span className="md:hidden"><Badge status={c.status} /></span>
              </div>
              <div className="hidden min-w-0 text-sm md:block"><p className="truncate">{c.email}</p><p className="text-muted-foreground">{c.phone}</p></div>
              <span className="hidden md:block"><Badge status={c.status} /></span>
              <div className="hidden text-xs text-muted-foreground md:block"><p>{count(c.id)} projects</p><p>{formatDate(c.created_at)}</p></div>
              {actions(c)}
            </li>
          ))}
        </ul>}
        {pages > 1 && <div className="flex items-center justify-between text-sm"><Button variant="outline" disabled={current === 1} onClick={() => setPage(current - 1)}>Previous</Button>Page {current} of {pages}<Button variant="outline" disabled={current === pages} onClick={() => setPage(current + 1)}>Next</Button></div>}
      </>}
      {editing && <ClientSheet client={editing} onClose={() => setEditing(null)} onSaved={reload} />}
    </div>
  )
}

export function ClientDetail() {
  const { id } = useParams()
  const { data, error, reload } = useLoad(async () => {
    const [clients, projects, services, tasks, interactions, milestones] = await Promise.all([list('clients'), list('projects', { client_id: id }), list('services'), list('tasks'), list('interactions', { client_id: id }, 'happened_at'), list('project_milestones')])
    return { clients, projects, services, tasks, interactions, milestones }
  }, id)
  const [tab, setTab] = useState('Overview')
  const [sheet, setSheet] = useState('')
  const client = data?.clients.find((c) => c.id === id)
  if (!client) return error || data ? <p>{error || 'Client not found.'} <Link to="/clients" className="underline">Back</Link></p> : <Skeleton />
  const { projects } = data
  const contact = 'inline-flex min-h-11 items-center gap-2 rounded-xl border border-border bg-card px-4 text-sm'
  const percent = (p) => {
    const own = data.tasks.filter((t) => t.project_id === p.id)
    return p.progress_override ?? (own.length ? Math.round(own.filter((t) => t.status === 'completed').length * 100 / own.length) : 0)
  }

  const next = (p) => data.milestones.filter((m) => m.project_id === p.id && !m.completed_at).sort((a, b) => (a.due_date ?? '9999').localeCompare(b.due_date ?? '9999'))[0]
  const projectRow = (p) => <li key={p.id}><Link to={`/projects/${p.id}`} className="block space-y-1 p-4 hover:bg-background">
    <p className="flex items-center justify-between gap-2 font-medium">{p.title}<Badge status={p.status} /></p>
    <p className="text-xs text-muted-foreground">{p.budget != null && `${formatINR(p.budget)} · `}{p.deadline && `due ${formatDate(p.deadline)} · `}{percent(p)}% complete</p>
    {next(p) && <p className="text-xs">Next milestone: {next(p).title}{next(p).due_date && ` (${formatDate(next(p).due_date)})`}</p>}
  </Link></li>
  const rows = 'divide-y divide-border rounded-2xl border border-border bg-card'

  return (
    <div className="space-y-4">
      <nav className="text-sm"><Link to="/clients" className="inline-flex min-h-11 items-center underline">Clients</Link> / {client.name}</nav>
      <header className="flex items-center gap-3">
        <Avatar name={client.name} className="size-14 text-lg" />
        <div className="min-w-0 flex-1"><h1 className="break-words text-2xl font-semibold">{client.name}</h1><p className="text-sm text-muted-foreground">{client.company} <Badge status={client.status} /></p></div>
        <Menu><button type="button" className={item} onClick={() => archive(client, reload)}>{client.status === 'archived' ? 'Restore' : 'Archive'}</button></Menu>
      </header>
      <div className="flex flex-wrap gap-2">
        {client.email && <a className={contact} href={`mailto:${client.email}`}><Mail className="size-4" />Email</a>}
        {client.phone && <a className={contact} href={`tel:${client.phone}`}><Phone className="size-4" />Call</a>}
        {client.whatsapp && <a className={contact} href={`https://wa.me/${client.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noreferrer"><MessageCircle className="size-4" />WhatsApp</a>}
        <Button variant="outline" onClick={() => setSheet('edit')}>Edit</Button>
        <Button variant="outline" onClick={() => setSheet('log')}>Record interaction</Button>
        <Button onClick={() => setSheet('project')}>New project</Button>
      </div>
      <dl className="glass grid grid-cols-2 overflow-hidden rounded-2xl border shadow-sm md:grid-cols-4">
        {[['Projects', projects.length], ['Ongoing', projects.filter(ongoing).length], ['Completed', projects.filter((p) => p.status === 'completed').length], ['Project value', formatINR(projects.filter((p) => p.status !== 'cancelled').reduce((s, p) => s + Math.round(Number(p.budget ?? 0) * 100), 0) / 100)]].map(([k, v]) => (
          <div key={k} className="p-4"><dt className="text-xs text-muted-foreground">{k}</dt><dd className="text-lg font-semibold">{v}</dd></div>
        ))}
      </dl>
      <div className="flex gap-4 border-b border-border">
        {['Overview', 'Projects', 'Activity'].map((t) => <button key={t} type="button" aria-pressed={tab === t} onClick={() => setTab(t)} className={`min-h-11 border-b-2 text-sm font-medium ${tab === t ? 'border-primary' : 'border-transparent text-muted-foreground'}`}>{t}</button>)}
      </div>
      {tab === 'Overview' && <div className="grid items-start gap-4 lg:grid-cols-[2fr_1fr]">
        <div className="space-y-4">
          <section><h2 className="mb-2 font-semibold">Current projects</h2>
            {projects.some(ongoing) ? <ul className={rows}>{projects.filter(ongoing).map(projectRow)}</ul> : <p className="text-sm text-muted-foreground">No ongoing projects.</p>}
          </section>
          <section><h2 className="mb-2 font-semibold">Recent activity</h2>
            {data.interactions.length === 0 && <p className="text-sm text-muted-foreground">Nothing recorded yet.</p>}
            <ol className="ml-1 space-y-3 border-l-2 border-primary/40 pl-4">{data.interactions.slice(0, 3).map((i) => <li key={i.id} className="text-sm"><p className="text-xs capitalize text-muted-foreground">{i.channel} · {formatDate(i.happened_at)}</p><p className="line-clamp-2">{i.summary}</p></li>)}</ol>
          </section>
        </div>
        <Card><dl className="space-y-3">
          {fields.filter((x) => !['name', 'status'].includes(x.name) && client[x.name]).map((x) => <div key={x.name}><dt className="text-xs text-muted-foreground">{x.label}</dt><dd className="whitespace-pre-wrap break-words text-sm">{client[x.name]}</dd></div>)}
          <div><dt className="text-xs text-muted-foreground">Added</dt><dd className="text-sm">{formatDate(client.created_at)}</dd></div>
        </dl></Card>
      </div>}
      {tab === 'Projects' && (projects.length === 0 ? <EmptyState title="No projects yet" text="Use New project to start one." /> : <ul className={rows}>{projects.map(projectRow)}</ul>)}
      {tab === 'Activity' && <Card><History key={data.interactions.length} match={{ client_id: id }} onChange={reload} /></Card>}
      {sheet === 'log' && <InteractionSheet match={{ client_id: id }} onClose={() => setSheet('')} onSaved={async () => { setTab('Activity'); await reload() }} />}
      {sheet === 'edit' && <ClientSheet client={client} onClose={() => setSheet('')} onSaved={reload} />}
      {sheet === 'project' && <Sheet title="New project" onClose={() => setSheet('')}>
        <RecordForm fields={fieldsFor(data)} initial={{ client_id: id, priority: 'medium' }} onCancel={() => setSheet('')} onSave={async (v) => { await save('projects', v); toast('Project created'); setSheet(''); setTab('Projects'); await reload() }} />
      </Sheet>}
    </div>
  )
}
