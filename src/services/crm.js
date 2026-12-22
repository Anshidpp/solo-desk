import { useCallback, useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

const unwrap = ({ data, error }) => { if (error) throw error; return data }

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
    .catch((e) => setState({ error: e.message })), [key])
  useEffect(() => { reload() }, [reload])
  return { ...state, reload }
}
