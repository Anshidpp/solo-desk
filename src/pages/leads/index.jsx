import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui'
import { RecordForm, Sheet } from '@/components/common'
import RecordList from '@/components/common/RecordList'
import History from '@/components/common/History'
import { convertLead, list, remove, save, useLoad } from '@/services/crm'
import { formatDate, formatINR } from '@/utils/format'

const statuses = ['new', 'contacted', 'qualified', 'proposal_sent', 'negotiation', 'won', 'lost']
const f = (name, label, type) => ({ name, label, type })
const fields = [
  { name: 'name', label: 'Name', required: true }, f('company', 'Company'), f('email', 'Email', 'email'),
  f('phone', 'Phone', 'tel'), f('source', 'Source'), f('budget', 'Estimated budget (₹)', 'number'),
  f('follow_up_on', 'Follow-up date', 'date'), { name: 'status', label: 'Status', options: statuses }, f('notes', 'Notes', 'textarea'),
]

export default function Leads() {
  const state = useLoad(() => list('leads'), 'leads')
  const [lead, setLead] = useState(null)
  const [failure, setFailure] = useState('')
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()
  const services = useLoad(() => list('services'), 'services')
  const open = (l) => { setFailure(''); setLead(l) }

  const run = async (action) => {
    setBusy(true)
    try { await action() } catch (e) { setFailure(e.message) }
    setBusy(false)
  }

  return (
    <>
      <RecordList title="Leads" {...state} statuses={statuses} onAdd={() => open({})} onOpen={open}
        extra={(l) => [l.budget != null && formatINR(l.budget), l.follow_up_on && `follow up ${formatDate(l.follow_up_on)}`].filter(Boolean).map((t) => ` · ${t}`)} />
      {lead && services.data && <Sheet title={lead.id ? lead.name : 'New lead'} onClose={() => setLead(null)}>
        <RecordForm key={lead.id} fields={[...fields, { name: 'service_id', label: 'Interested service', options: [['', 'None'], ...(services.data ?? []).map((s) => [s.id, s.name])] }]} initial={lead} onSave={async (v) => { await save('leads', v); setLead(null); await state.reload() }} />
        {lead.id && <div className="mt-4 space-y-4">
          <div className="flex gap-2">
            {lead.converted_client_id
              ? <Button variant="dark" onClick={() => navigate(`/clients/${lead.converted_client_id}`)}>View client</Button>
              : <Button variant="dark" disabled={busy} onClick={() => run(async () => navigate(`/clients/${await convertLead(lead.id)}`))}>Convert to client</Button>}
            <Button variant="outline" disabled={busy} onClick={() => window.confirm('Delete this lead and its history?') && run(async () => { await remove('leads', lead.id); setLead(null); await state.reload() })}>Delete</Button>
          </div>
          {failure && <p role="alert" className="text-sm text-red-600">{failure}</p>}
          {!lead.converted_client_id && <History match={{ lead_id: lead.id }} />}
        </div>}
      </Sheet>}
    </>
  )
}
