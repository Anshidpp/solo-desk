import { EmptyState } from '@/components/ui'

export default function Placeholder({ label, icon }) {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">{label}</h1>
      <EmptyState icon={icon} title={`${label} is coming soon`} text="This section will be built in a later phase." />
    </div>
  )
}
