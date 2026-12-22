import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Button, Card } from '@/components/ui'
import { RecordForm, Sheet } from '@/components/common'
import RecordList from '@/components/common/RecordList'
import History from '@/components/common/History'
import { list, save, useLoad } from '@/services/crm'
import { formatDate } from '@/utils/format'

const statuses = ['active', 'inactive', 'completed', 'archived']
const f = (name, label, type) => ({ name, label, type })
const fields = [
  { name: 'name', label: 'Client name', required: true }, f('company', 'Company'), f('email', 'Email', 'email'),
  f('phone', 'Phone', 'tel'), f('whatsapp', 'WhatsApp', 'tel'), f('website', 'Website'), f('category', 'Business category'),
  f('address', 'Address', 'textarea'), f('source', 'Source'), f('gstin', 'GSTIN'),
  { name: 'status', label: 'Status', options: statuses }, f('notes', 'Notes', 'textarea'),
]

export function Clients() {
  const state = useLoad(() => list('clients'), 'clients')
  const [adding, setAdding] = useState(false)
  const navigate = useNavigate()
  return (
    <>
      <RecordList title="Clients" {...state} statuses={statuses} onAdd={() => setAdding(true)} onOpen={(c) => navigate(`/clients/${c.id}`)} />
      {adding && <Sheet title="New client" onClose={() => setAdding(false)}>
        <RecordForm fields={fields} onSave={async (v) => { await save('clients', v); setAdding(false); await state.reload() }} />
      </Sheet>}
    </>
  )
}

export function ClientDetail() {
  const { id } = useParams()
  const { data, error, loading, reload } = useLoad(() => list('clients', { id }), id)
  const [editing, setEditing] = useState(false)
  const client = data?.[0]
  const projects = useLoad(() => list('projects', { client_id: id }), `p${id}`)
  if (loading) return <p>Loading…</p>
  if (!client) return <p>{error || 'Client not found.'} <Link to="/clients" className="underline">Back</Link></p>

  return (
    <div className="max-w-xl space-y-4">
      <Link to="/clients" className="inline-flex min-h-11 items-center underline">← Clients</Link>
      <h1 className="text-2xl font-semibold">{client.name}</h1>
      <Card className="space-y-1 text-sm">
        {fields.slice(1).map(({ name, label }) => client[name] && <p key={name} className="break-words"><span className="text-muted-foreground">{label}: </span>{client[name]}</p>)}
        <p><span className="text-muted-foreground">Added: </span>{formatDate(client.created_at)}</p>
      </Card>
      <Button onClick={() => setEditing(true)}>Edit or archive</Button>
      <Card>
        <h2 className="font-semibold">Projects</h2>
        {projects.data?.length === 0 && <p className="text-sm text-muted-foreground">No projects yet.</p>}
        {projects.data?.map((p) => <Link key={p.id} to={`/projects/${p.id}`} className="flex min-h-11 items-center underline">{p.title}</Link>)}
      </Card>
      <Card><History match={{ client_id: id }} /></Card>
      {editing && <Sheet title="Edit client" onClose={() => setEditing(false)}>
        <RecordForm fields={fields} initial={client} onSave={async (v) => { await save('clients', v); setEditing(false); await reload() }} />
      </Sheet>}
    </div>
  )
}
