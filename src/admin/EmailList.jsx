import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { fetchAll, useLoad } from './data'
import { button, danger, downloadCsv, ghost } from './ui'

const load = () => fetchAll('subscribers', 'id,name,email,created_at', 'created_at')

export default function EmailList() {
  const { data, error, reload } = useLoad(load)
  const [confirm, setConfirm] = useState(null)
  const [message, setMessage] = useState('')
  const remove = async (id) => {
    const { error: failed } = await supabase.from('subscribers').delete().eq('id', id)
    setConfirm(null)
    setMessage(failed?.message ?? '')
    reload()
  }
  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-4xl font-bold">Email list <span className="opacity-50">({data?.length ?? '…'})</span></h1>
        <button type="button" className={button} disabled={!data?.length} onClick={() => downloadCsv('subscribers.csv', ['name', 'email', 'joined'], data.map((r) => [r.name, r.email, r.created_at]))}>Download CSV</button>
      </div>
      {(error || message) && <p role="alert" className="card mt-5 p-5">{error || message}</p>}
      {data && !data.length && <p className="mt-6 opacity-70">No one has subscribed yet.</p>}
      <ul className="mt-6">
        {data?.map((r) => (
          <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-fg/10 py-3">
            <p><strong>{r.name}</strong> · {r.email} <span className="text-sm opacity-60">· {new Date(r.created_at).toLocaleDateString('en-CA')}</span></p>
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
