import { FolderKanban } from 'lucide-react'
import { Card, EmptyState } from '@/components/ui'
import { cn } from '@/lib/utils'

const stats = ['Total income', 'Expenses', 'Active projects', 'Pending tasks']

export default function Dashboard() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Welcome to SoloDesk</h1>
        <p className="text-sm text-muted-foreground">Your freelance business at a glance.</p>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((label, i) => (
          <Card key={label} className={cn(i === 0 && 'border-primary bg-primary text-ink')}>
            <p className="text-sm">{label}</p>
            <p className="mt-2 text-2xl font-semibold">—</p>
          </Card>
        ))}
      </div>
      <EmptyState icon={FolderKanban} title="No activity yet" text="Your projects, deadlines and payments will appear here." />
    </div>
  )
}
