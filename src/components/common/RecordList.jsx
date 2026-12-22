import { useState } from 'react'
import { Plus } from 'lucide-react'
import { Button, Card, EmptyState, Input } from '@/components/ui'

export default function RecordList({ title, data, error, loading, statuses, onAdd, onOpen, extra }) {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const [sort, setSort] = useState('newest')
  const rows = (data ?? [])
    .filter((r) => (!status || r.status === status) && [r.name, r.company, r.email, r.phone].join(' ').toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => (sort === 'name' ? a.name.localeCompare(b.name) : b.created_at.localeCompare(a.created_at)))
  const select = 'min-h-11 rounded-xl border border-border bg-card px-3 capitalize'

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{title}</h1>
        <Button onClick={onAdd}><Plus className="size-4" />Add</Button>
      </div>
      <Input placeholder="Search name, company, email, phone" value={query} onChange={(e) => setQuery(e.target.value)} />
      <div className="grid grid-cols-2 gap-2">
        <select aria-label="Status" className={select} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          {statuses.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
        </select>
        <select aria-label="Sort" className={select} value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="newest">Newest</option><option value="name">Name</option>
        </select>
      </div>
      {loading && <p>Loading…</p>}
      {error && <p role="alert" className="text-red-600">{error}</p>}
      {data && rows.length === 0 && <EmptyState title="Nothing here" text={data.length ? 'No matches. Try another search or filter.' : 'Tap Add to create your first one.'} />}
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {rows.map((r) => (
          <button key={r.id} type="button" onClick={() => onOpen(r)} className="text-left">
            <Card>
              <p className="font-semibold">{r.name}</p>
              <p className="text-sm text-muted-foreground">{r.company || r.phone || r.email}</p>
              <p className="mt-1 text-xs capitalize">{r.status.replace('_', ' ')}{extra?.(r)}</p>
            </Card>
          </button>
        ))}
      </div>
    </div>
  )
}
