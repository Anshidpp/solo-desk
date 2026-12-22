import { RecordForm } from '.'
import { list, save, useLoad } from '@/services/crm'
import { formatDate } from '@/utils/format'

const fields = [
  { name: 'channel', label: 'Channel', options: ['call', 'email', 'whatsapp', 'meeting', 'other'] },
  { name: 'summary', label: 'What was discussed', type: 'textarea', required: true },
]

export default function History({ match }) {
  const { data, error, loading, reload } = useLoad(() => list('interactions', match, 'happened_at'), Object.values(match)[0])
  return (
    <section className="space-y-3">
      <h2 className="font-semibold">Communication history</h2>
      <RecordForm fields={fields} onSave={async (v) => { await save('interactions', { ...v, ...match }); await reload() }} />
      {loading && <p>Loading…</p>}
      {error && <p className="text-red-600">{error}</p>}
      {data?.length === 0 && <p className="text-sm text-muted-foreground">Nothing recorded yet.</p>}
      {data?.map((i) => (
        <div key={i.id} className="border-t border-border pt-2 text-sm">
          <p className="capitalize text-muted-foreground">{i.channel} · {formatDate(i.happened_at)}</p>
          <p className="whitespace-pre-wrap">{i.summary}</p>
        </div>
      ))}
    </section>
  )
}
