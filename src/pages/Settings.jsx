import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useTheme } from '@/context/ThemeContext'
import { useAuth } from '@/context/AuthContext'
import { Button, Card, Input } from '@/components/ui'

const fields = { full_name: 'Full name', business_name: 'Business name', phone: 'Phone', gstin: 'GSTIN (optional)', upi_id: 'UPI ID' }

export default function Settings() {
  const { user } = useAuth()
  const { theme, toggle } = useTheme()
  const [profile, setProfile] = useState(null)
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    supabase.from('profiles').select(Object.keys(fields).join(',')).eq('user_id', user.id).maybeSingle()
      .then(({ data, error }) => {
        if (error) setMessage(`Could not load your profile: ${error.message}`)
        else setProfile(data ?? {})
      })
  }, [user.id])

  const save = async (e) => {
    e.preventDefault()
    setSaving(true)
    const { error } = await supabase.from('profiles').upsert({ ...profile, user_id: user.id })
    setMessage(error ? `Could not save: ${error.message}` : 'Profile saved.')
    setSaving(false)
  }

  return (
    <div className="max-w-md space-y-4">
      <h1 className="text-2xl font-semibold">Settings</h1>
      <Card>
        <p className="mb-3 text-sm text-muted-foreground">{user.email}</p>
        {profile && (
          <form onSubmit={save} className="space-y-3">
            {Object.entries(fields).map(([key, label]) => (
              <label key={key} className="block text-sm">
                {label}
                <Input value={profile[key] ?? ''} onChange={(e) => setProfile({ ...profile, [key]: e.target.value })} />
              </label>
            ))}
            <Button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save profile'}</Button>
          </form>
        )}
        <p role="status" className="mt-2 text-sm">{message || (!profile && 'Loading…')}</p>
      </Card>
      <Card>
        <label className="flex min-h-11 items-center justify-between gap-3">
          Dark mode
          <input type="checkbox" className="size-6 accent-primary" checked={theme === 'dark'} onChange={toggle} />
        </label>
      </Card>
      <Button variant="outline" onClick={() => supabase.auth.signOut()}>Sign out</Button>
    </div>
  )
}
