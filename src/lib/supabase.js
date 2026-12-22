import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

if (!url || !key) {
  const message = 'Missing Supabase values. Copy .env.example to .env, fill it in and restart.'
  document.body.textContent = message
  throw new Error(message)
}

export const supabase = createClient(url, key)
