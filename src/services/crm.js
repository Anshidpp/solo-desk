import { useCallback, useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

const messages = {
  23503: 'This record is linked to other data.',
  23505: 'That already exists.',
  23514: 'Check the values. A deadline cannot be before the start date, for example.',
  42501: 'Permission denied. Sign in again.',
}
const unwrap = ({ data, error }) => {
  if (!error) return data
  console.error(error)
  throw new Error(error.code === 'P0001' ? error.message : messages[error.code] ?? 'Could not complete that. Check your connection and try again.')
}

export const list = async (table, match = {}, order = 'created_at') =>
  unwrap(await supabase.from(table).select('*').match(match).order(order, { ascending: false }))

export const save = async (table, { id, created_at, updated_at, user_id, ...values }) =>
  unwrap(await (id ? supabase.from(table).update(values).eq('id', id) : supabase.from(table).insert(values)).select().single())

export const remove = async (table, id) => unwrap(await supabase.from(table).delete().eq('id', id))

export const convertLead = async (id) => unwrap(await supabase.rpc('convert_lead', { p_lead: id }))

export function useLoad(loader, key) {
  const [state, setState] = useState({ loading: true })
  const reload = useCallback(() => loader()
    .then((data) => setState({ data }))
    .catch((e) => setState((s) => ({ data: s.data, error: e.message }))), [key])
  useEffect(() => { reload() }, [reload])
  return { ...state, reload }
}
