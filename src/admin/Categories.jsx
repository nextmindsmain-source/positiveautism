import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { fetchAll, useLoad } from './data'
import { button, field, ghost } from './ui'

const load = async () => ({
  products: await fetchAll('products', 'id,categories'),
  stories: await fetchAll('stories', 'id,categories'),
})

function List({ table, title, rows, onDone }) {
  const [editing, setEditing] = useState(null)
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const counts = {}
  rows.forEach((r) => r.categories.forEach((c) => { counts[c] = (counts[c] ?? 0) + 1 }))

  const rename = async (e) => {
    e.preventDefault()
    const next = name.trim()
    if (!next) return
    setBusy(true)
    let problem = ''
    for (const r of rows.filter((x) => x.categories.includes(editing))) {
      const categories = [...new Set(r.categories.map((c) => (c === editing ? next : c)))]
      const { error } = await supabase.from(table).update({ categories }).eq('id', r.id)
      if (error) { problem = error.message; break }
    }
    setBusy(false)
    setEditing(null)
    onDone(problem || 'Category renamed.')
  }

  return (
    <div className="card p-6">
      <h2 className="text-xl font-bold">{title}</h2>
      {!rows.length && <p className="mt-3 opacity-70">Import first, then categories appear here.</p>}
      <ul className="mt-3">
        {Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([c, n]) => (
          <li key={c} className="border-b border-fg/10 py-3">
            {editing === c ? (
              <form onSubmit={rename} className="flex flex-wrap items-end gap-2">
                <label className="flex-1 text-sm">New name for {c}<input value={name} onChange={(e) => setName(e.target.value)} className={field} /></label>
                <button type="submit" disabled={busy} className={button}>{busy ? 'Renaming…' : 'Rename'}</button>
                <button type="button" className={ghost} onClick={() => setEditing(null)}>Cancel</button>
              </form>
            ) : (
              <div className="flex items-center justify-between gap-3">
                <span>{c} <span className="opacity-55">({n})</span></span>
                <button type="button" className={ghost} onClick={() => { setEditing(c); setName(c) }}>Rename</button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function Categories() {
  const { data, error, reload } = useLoad(load)
  const [message, setMessage] = useState('')
  const done = (m) => { setMessage(m); reload() }
  return (
    <section>
      <h1 className="text-4xl font-bold">Categories</h1>
      {(error || message) && <p role="status" className="card mt-5 p-5">{error || message}</p>}
      {data && (
        <div className="mt-6 grid gap-6 xl:grid-cols-2">
          <List table="products" title="Shop categories" rows={data.products} onDone={done} />
          <List table="stories" title="Blog categories" rows={data.stories} onDone={done} />
        </div>
      )}
    </section>
  )
}
