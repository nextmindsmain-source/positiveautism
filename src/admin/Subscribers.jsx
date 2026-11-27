import { useCallback, useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { button, danger, ghost } from './ui'

// a leading = + - @ would run as a formula in spreadsheet apps
const cell = (v) => `"${String(v).replace(/^([=+\-@])/, "'$1").replace(/"/g, '""')}"`

export default function Subscribers() {
  const [rows, setRows] = useState(null)
  const [message, setMessage] = useState('')
  const [confirm, setConfirm] = useState(null)

  const load = useCallback(() => {
    supabase.from('subscribers').select('*').order('created_at', { ascending: false }).limit(1000).then(({ data, error }) => {
      if (error) setMessage(error.message)
      else setRows(data)
    })
  }, [])
  useEffect(load, [load])

  const remove = async (id) => {
    const { error } = await supabase.from('subscribers').delete().eq('id', id)
    setConfirm(null)
    if (error) setMessage(error.message)
    load()
  }

  const download = () => {
    const csv = ['name,email,joined', ...rows.map((r) => [r.name, r.email, r.created_at].map(cell).join(','))].join('\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    a.download = 'subscribers.csv'
    a.click()
    URL.revokeObjectURL(a.href)
  }

  if (!rows) return <p role="status">{message || 'Loading subscribers…'}</p>
  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-4xl font-semibold">Subscribers <span className="text-fg/50">({rows.length})</span></h1>
        <button type="button" className={button} disabled={!rows.length} onClick={download}>Download CSV</button>
      </div>
      {message && <p role="alert" className="mt-4 font-bold text-warm">{message}</p>}
      {!rows.length && <p className="mt-6 text-fg/70">No one has subscribed yet.</p>}
      <ul className="mt-6">
        {rows.map((r) => (
          <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-fg/10 py-3">
            <p><strong>{r.name}</strong> · {r.email} <span className="text-sm text-fg/60">· {new Date(r.created_at).toLocaleDateString()}</span></p>
            {confirm === r.id ? (
              <span className="flex gap-2">
                <button type="button" className={danger} onClick={() => remove(r.id)}>Remove for good</button>
                <button type="button" className={ghost} onClick={() => setConfirm(null)}>Keep</button>
              </span>
            ) : <button type="button" className={ghost} onClick={() => setConfirm(r.id)}>Remove</button>}
          </li>
        ))}
      </ul>
    </section>
  )
}
