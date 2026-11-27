import { useCallback, useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

// every row of a query, past the 1000-row page limit
export async function fetchAll(table, columns, order = 'id') {
  const all = []
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase.from(table).select(columns).order(order, { ascending: false }).range(from, from + 999)
    if (error) throw error
    all.push(...data)
    if (data.length < 1000) return all
  }
}

export const explain = (error) =>
  /schema cache|does not exist|PGRST20/.test(`${error.code} ${error.message}`) ? 'This part of the database is not set up yet. Run supabase/store.sql in the Supabase SQL Editor.' : error.message

export function useLoad(loader) {
  const [state, setState] = useState({ data: null, error: '', at: null })
  const reload = useCallback(() => {
    loader().then((data) => setState({ data, error: '', at: Date.now() }))
      .catch((e) => setState((s) => ({ ...s, error: explain(e) })))
  }, [loader])
  useEffect(reload, [reload])
  return { ...state, reload }
}

export function useStats(days) {
  const loader = useCallback(async () => {
    const { data, error } = await supabase.rpc('admin_stats', { days, tz: Intl.DateTimeFormat().resolvedOptions().timeZone })
    if (error) throw error
    return data
  }, [days])
  const state = useLoad(loader)
  const { reload } = state
  useEffect(() => {
    const t = setInterval(() => !document.hidden && reload(), 60000)
    return () => clearInterval(t)
  }, [reload])
  return state
}
