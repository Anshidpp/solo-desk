import { useState } from 'react'
import { format, parseISO } from 'date-fns'
import { RecordForm, Sheet } from '.'
import { Button } from '@/components/ui'
import { toast } from '@/components/ui/feedback'
import { list, remove, save, useLoad } from '@/services/crm'
import { formatDate } from '@/utils/format'

const fields = [
  { name: 'channel', label: 'Channel', options: ['call', 'email', 'whatsapp', 'meeting', 'other'] },
  { name: 'happened_at', label: 'When', type: 'datetime-local', required: true },
  { name: 'summary', label: 'What was discussed', type: 'textarea', required: true },
]

export function InteractionSheet({ initial = {}, match, onClose, onSaved }) {
  const when = initial.happened_at ? parseISO(initial.happened_at) : new Date()
  return (
    <Sheet title={initial.id ? 'Edit interaction' : 'Record interaction'} onClose={onClose}>
      <RecordForm fields={fields} initial={{ ...initial, happened_at: format(when, "yyyy-MM-dd'T'HH:mm") }} onCancel={onClose}
        onSave={async (v) => {
          await save('interactions', { ...v, ...match, happened_at: new Date(v.happened_at).toISOString() })
          toast('Interaction saved'); onClose(); await onSaved()
        }} />
    </Sheet>
  )
}

export default function History({ match, onChange }) {
  const { data, error, loading, reload } = useLoad(() => list('interactions', match, 'happened_at'), Object.values(match)[0])
  const [editing, setEditing] = useState(null)
  const refresh = async () => { await reload(); await onChange?.() }
  const destroy = async (id) => {
    if (!window.confirm('Delete this interaction?')) return
    try { await remove('interactions', id); await refresh() } catch (e) { toast(e.message) }
  }
  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-semibold">Communication history</h2>
        <Button variant="outline" onClick={() => setEditing({})}>Add</Button>
      </div>
      {loading && <p>Loading…</p>}
      {error && <p role="alert" className="text-red-600">{error}</p>}
      {data?.length === 0 && <p className="text-sm text-muted-foreground">Nothing recorded yet.</p>}
      <ol className="ml-1 space-y-3 border-l-2 border-primary/40 pl-4">
        {data?.map((i) => (
          <li key={i.id} className="text-sm">
            <p className="text-xs capitalize text-muted-foreground">{i.channel} · {formatDate(i.happened_at)}</p>
            <p className="whitespace-pre-wrap">{i.summary}</p>
            <button type="button" className="min-h-11 pr-4 underline" onClick={() => setEditing(i)}>Edit</button>
            <button type="button" className="min-h-11 underline" onClick={() => destroy(i.id)}>Delete</button>
          </li>
        ))}
      </ol>
      {editing && <InteractionSheet initial={editing} match={match} onClose={() => setEditing(null)} onSaved={refresh} />}
    </section>
  )
}
