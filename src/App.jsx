import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function App() {
  const [status, setStatus] = useState('Checking connection…')

  useEffect(() => {
    // Signed out, so "permission denied" (42501) is the correct, secure result
    supabase.from('clients').select('id').limit(1).then(({ error }) => {
      setStatus(error?.code === '42501'
        ? 'Connected. The database is locked to signed-out visitors.'
        : `Check setup: ${error?.message ?? 'signed-out access was not blocked'}`)
    })
  }, [])

  return (
    <main className="grid min-h-dvh place-items-center p-4">
      <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-6 shadow-sm">
        <h1 className="text-2xl font-semibold">SoloDesk</h1>
        <p className="mt-2 text-muted-foreground">{status}</p>
      </div>
    </main>
  )
}
