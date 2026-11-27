import { useCallback, useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import builtIn from '@/data/index.json'
import { formatDate } from '@/lib/content'
import Editor from './Editor'
import { button, danger, field, ghost } from './ui'

const LIST = 'id,slug,title,image,categories,date,published'

export default function Stories() {
  const [rows, setRows] = useState(null)
  const [message, setMessage] = useState('')
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState(null) // null | 'new' | id
  const [confirm, setConfirm] = useState(null)
  const [importing, setImporting] = useState('')

  const load = useCallback(() => {
    supabase.from('stories').select(LIST).order('date', { ascending: false }).limit(1000).then(({ data, error }) => {
      if (error) setMessage(error.message)
      else setRows(data)
    })
  }, [])
  useEffect(load, [load])

  // copies the articles that shipped with the site into the database
  const importAll = async () => {
    setMessage('')
    try {
      const have = new Set(rows.map((r) => r.slug))
      const todo = builtIn.filter((p) => !have.has(p.slug))
      for (let i = 0; i < todo.length; i += 10) {
        setImporting(`Importing ${i} of ${todo.length}…`)
        const batch = await Promise.all(todo.slice(i, i + 10).map(async (p) => {
          const res = await fetch(`/data/story/${encodeURIComponent(p.slug)}.json`)
          if (!res.ok) throw new Error(`Could not read ${p.slug}`)
          const { slug, title, excerpt, image, categories, date, minutes } = p
          return { slug, title, excerpt, image, categories, date, minutes, body: await res.json(), published: true }
        }))
        const { error } = await supabase.from('stories').upsert(batch, { onConflict: 'slug', ignoreDuplicates: true })
        if (error) throw error
      }
      setMessage(`Imported ${todo.length} stories.`)
    } catch (err) {
      setMessage(`Import stopped: ${err.message}. Press import again to finish.`)
    }
    setImporting('')
    load()
  }

  const remove = async (id) => {
    const { error } = await supabase.from('stories').delete().eq('id', id)
    setConfirm(null)
    setMessage(error ? error.message : 'Story deleted.')
    load()
  }

  if (editing !== null) {
    return <Editor id={editing === 'new' ? null : editing} onClose={(saved) => { setEditing(null); if (saved) { setMessage('Story saved.'); load() } }} />
  }
  if (!rows) return <p role="status">{message || 'Loading stories…'}</p>

  const missing = builtIn.filter((p) => !rows.some((r) => r.slug === p.slug)).length
  const shown = rows.filter((r) => r.title.toLowerCase().includes(search.toLowerCase()))

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-4xl font-semibold">Stories <span className="text-fg/50">({rows.length})</span></h1>
        <button type="button" className={button} disabled={!rows.length || !!importing} onClick={() => setEditing('new')}>New story</button>
      </div>
      {message && <p role="status" className="mt-4 font-bold text-accent">{message}</p>}

      {(!rows.length || (missing > 0 && rows.length < builtIn.length)) && (
        <div className="mt-6 rounded-2xl border border-accent bg-surface p-6">
          <p className="max-w-[60ch]">{rows.length
            ? `${missing} of the site's original articles are not in the database.`
            : 'Start here. Import the current articles so you can edit them. The public site keeps showing them until you do.'}</p>
          <button type="button" className={`${button} mt-4`} disabled={!!importing} onClick={importAll}>{importing || `Import ${missing} articles`}</button>
        </div>
      )}

      <label className="mt-8 block max-w-md text-sm">Search by title
        <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} className={field} />
      </label>
      <ul className="mt-6">
        {shown.map((r) => (
          <li key={r.id} className="flex flex-wrap items-center gap-4 border-b border-fg/10 py-4">
            {r.image ? <img src={r.image} alt="" loading="lazy" className="h-14 w-20 rounded-lg object-cover" /> : <span className="h-14 w-20 rounded-lg bg-surface" />}
            <div className="min-w-[220px] flex-1">
              <p className="font-display text-lg">{r.title}</p>
              <p className="text-sm text-fg/60">{formatDate(r.date)} · {r.published ? 'Published' : 'Draft'} · {r.categories.join(', ') || 'No category'}</p>
            </div>
            <div className="flex gap-2">
              <button type="button" className={ghost} onClick={() => setEditing(r.id)}>Edit</button>
              {confirm === r.id ? (
                <>
                  <button type="button" className={danger} onClick={() => remove(r.id)}>Delete for good</button>
                  <button type="button" className={ghost} onClick={() => setConfirm(null)}>Keep</button>
                </>
              ) : (
                <button type="button" className={ghost} onClick={() => setConfirm(r.id)}>Delete</button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
