import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { money } from '@/shop/store'
import { slugify } from '@/lib/blocks'
import { fetchAll, useLoad } from './data'
import { button, danger, field, ghost } from './ui'

const load = () => fetchAll('products', 'id,slug,name,price_cents,image,categories,published,file_path')
const key = (s) => s.toLowerCase().replace(/\.(pdf|zip|docx?|pptx?)$/, '').replace(/[^a-z0-9]+/g, '')

async function attach(product, file) {
  const path = `${product.id}/${crypto.randomUUID()}.${file.name.split('.').pop().toLowerCase()}`
  const { error: upload } = await supabase.storage.from('ebooks').upload(path, file)
  if (upload) throw upload
  const { error } = await supabase.from('products').update({ file_path: path }).eq('id', product.id)
  if (error) throw error
  if (product.file_path) await supabase.storage.from('ebooks').remove([product.file_path])
}

function Edit({ id, onClose }) {
  const [p, setP] = useState(() => (id ? null : { name: '', price: '5.00', summary: '', text: '', categories: '', image: '', published: true, file_path: null }))
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')
  const [confirm, setConfirm] = useState(false)

  useEffect(() => {
    if (!id) return
    supabase.from('products').select('*').eq('id', id).single().then(({ data, error: failed }) => {
      if (failed) setError(failed.message)
      else setP({ ...data, price: (data.price_cents / 100).toFixed(2), text: data.description.join('\n\n'), categories: data.categories.join(', '), image: data.image ?? '' })
    })
  }, [id])
  if (!p) return <p role="status">{error || 'Loading…'}</p>
  const set = (k) => (e) => setP({ ...p, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })

  const cover = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    setBusy('Uploading cover…')
    const path = `${crypto.randomUUID()}.${file.name.split('.').pop().toLowerCase()}`
    const { error: failed } = await supabase.storage.from('media').upload(path, file)
    setBusy('')
    if (failed) return setError(failed.message)
    setP((s) => ({ ...s, image: supabase.storage.from('media').getPublicUrl(path).data.publicUrl }))
  }

  const save = async (e) => {
    e.preventDefault()
    const file = e.currentTarget.elements.ebook.files[0]
    const price = Math.round(Number(p.price) * 100)
    if (!(price === 0 || price >= 50)) return setError('The price must be free (0) or at least $0.50.')
    setBusy('Saving…')
    setError('')
    const row = {
      name: p.name.trim(), price_cents: price, summary: p.summary.trim(),
      description: p.text.split('\n').map((l) => l.trim()).filter(Boolean),
      categories: p.categories.split(',').map((c) => c.trim()).filter(Boolean),
      image: p.image || null, published: p.published,
    }
    const productId = id ?? Date.now()
    const query = id ? supabase.from('products').update(row).eq('id', id) : supabase.from('products').insert({ ...row, id: productId, slug: `${slugify(row.name)}-${productId % 100000}` })
    const { error: failed } = await query
    if (failed) { setBusy(''); return setError(failed.message) }
    try {
      if (file) { setBusy('Uploading ebook…'); await attach({ id: productId, file_path: p.file_path }, file) }
    } catch (err) {
      setBusy('')
      return setError(`Saved, but the file did not upload: ${err.message}`)
    }
    onClose('Ebook saved.')
  }

  const remove = async () => {
    const { error: failed } = await supabase.from('products').delete().eq('id', id)
    if (failed) return setError(failed.message)
    if (p.file_path) await supabase.storage.from('ebooks').remove([p.file_path])
    onClose('Ebook deleted.')
  }

  return (
    <form onSubmit={save} className="mx-auto max-w-3xl space-y-5">
      <h1 className="text-4xl font-bold">{id ? 'Edit ebook' : 'New ebook'}</h1>
      <label className="block text-sm">Name<input required value={p.name} onChange={set('name')} className={field} /></label>
      <label className="block text-sm">Price in CAD<input required type="number" min="0" step="0.01" value={p.price} onChange={set('price')} className={field} /></label>
      <label className="block text-sm">Categories, separated by commas<input value={p.categories} onChange={set('categories')} className={field} /></label>
      <label className="block text-sm">Short summary<textarea rows="2" value={p.summary} onChange={set('summary')} className={field} /></label>
      <label className="block text-sm">Description<textarea rows="10" value={p.text} onChange={set('text')} className={field} /></label>
      <label className="block text-sm">Cover picture<input type="file" accept="image/jpeg,image/png,image/webp" onChange={cover} className={field} /></label>
      {p.image && <img src={p.image} alt="Cover" className="h-40 rounded-xl" />}
      <label className="block text-sm">Ebook file (private, up to 50 MB). {p.file_path ? 'A file is attached. Choosing a new one replaces it.' : 'No file yet, so it cannot be bought.'}
        <input type="file" name="ebook" accept=".pdf,.zip,.doc,.docx,.ppt,.pptx" className={field} />
      </label>
      <label className="flex items-center gap-3"><input type="checkbox" checked={p.published} onChange={set('published')} /> Show in the shop</label>
      {error && <p role="alert" className="font-bold">{error}</p>}
      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={!!busy} className={button}>{busy || 'Save ebook'}</button>
        <button type="button" className={ghost} onClick={() => onClose('')}>Cancel</button>
        {id && (confirm
          ? <button type="button" className={danger} onClick={remove}>Delete for good</button>
          : <button type="button" className={ghost} onClick={() => setConfirm(true)}>Delete</button>)}
      </div>
    </form>
  )
}

export default function Ebooks() {
  const { data, error, reload } = useLoad(load)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [count, setCount] = useState(30)
  const [editing, setEditing] = useState(undefined)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState('')

  if (editing !== undefined) return <Edit id={editing} onClose={(m) => { setEditing(undefined); setMessage(m); reload() }} />

  const importAll = async () => {
    setMessage('')
    try {
      const list = await (await fetch('/data/products.json')).json()
      const have = new Set(data.map((p) => p.id))
      const todo = list.filter((p) => !have.has(p.id))
      for (let i = 0; i < todo.length; i += 20) {
        setBusy(`Importing ${i} of ${todo.length}…`)
        const rows = await Promise.all(todo.slice(i, i + 20).map(async (p) => ({ ...p, description: await (await fetch(`/data/product/${p.slug}.json`)).json() })))
        const { error: failed } = await supabase.from('products').upsert(rows, { onConflict: 'id', ignoreDuplicates: true })
        if (failed) throw failed
      }
      setMessage(`Imported ${todo.length} ebooks. Now attach their files so they can be bought.`)
    } catch (err) {
      setMessage(`Import stopped: ${err.message}. Press import again to finish.`)
    }
    setBusy('')
    reload()
  }

  // many files at once: each is matched to the ebook with the same name
  const bulk = async (e) => {
    const files = [...e.target.files]
    e.target.value = ''
    const index = new Map()
    for (const p of data) {
      for (const k of new Set([key(p.name), key(p.slug), key(p.name.split('(')[0])])) index.set(k, index.has(k) ? null : p)
    }
    let done = 0
    const missed = []
    for (const [i, file] of files.entries()) {
      setBusy(`Uploading ${i + 1} of ${files.length}…`)
      const product = index.get(key(file.name))
      if (!product) { missed.push(file.name); continue }
      try { await attach(product, file); done++ } catch { missed.push(file.name) }
    }
    setBusy('')
    setMessage(`Attached ${done} file${done === 1 ? '' : 's'}.${missed.length ? ` Not matched or failed: ${missed.join(', ')}. Attach these from each ebook's Edit screen.` : ''}`)
    reload()
  }

  const rows = (data ?? []).filter((p) => p.name.toLowerCase().includes(search.toLowerCase()) && (filter === 'all' || !p.file_path))
  const noFile = (data ?? []).filter((p) => !p.file_path).length

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-4xl font-bold">Ebooks <span className="opacity-50">({data?.length ?? '…'})</span></h1>
        <button type="button" className={button} disabled={!data} onClick={() => setEditing(null)}>New ebook</button>
      </div>
      {error && <p role="alert" className="card mt-5 p-5">{error}</p>}
      {message && <p role="status" className="mt-4 text-accent">{message}</p>}
      {data && data.length < 346 && (
        <div className="card mt-5 p-6">
          <p>Copy the ebooks from your old site into the store. Until the first import, the shop shows them but cannot sell.</p>
          <button type="button" className={`${button} mt-4`} disabled={!!busy} onClick={importAll}>{busy || 'Import the 346 ebooks'}</button>
        </div>
      )}
      {data?.length > 0 && (
        <div className="card mt-5 p-6">
          <p><b>{noFile}</b> ebook{noFile === 1 ? ' has' : 's have'} no file yet and cannot be bought. Choose many files at once; each is matched by its file name to the ebook name.</p>
          <label className="mt-3 block text-sm">Attach files<input type="file" multiple accept=".pdf,.zip,.doc,.docx,.ppt,.pptx" onChange={bulk} disabled={!!busy} className={field} /></label>
          {busy && <p role="status" className="mt-2">{busy}</p>}
        </div>
      )}
      <div className="mt-6 flex flex-wrap items-end gap-3">
        <label className="min-w-[260px] flex-1 text-sm">Search<input type="search" value={search} onChange={(e) => { setSearch(e.target.value); setCount(30) }} className={field} /></label>
        <button type="button" aria-pressed={filter === 'nofile'} className={ghost} onClick={() => setFilter(filter === 'all' ? 'nofile' : 'all')}>{filter === 'all' ? 'Only without a file' : 'Show all'}</button>
      </div>
      <ul className="mt-4">
        {rows.slice(0, count).map((p) => (
          <li key={p.id} className="flex flex-wrap items-center gap-4 border-b border-fg/10 py-3">
            {p.image ? <img src={p.image} alt="" loading="lazy" className="h-14 w-14 rounded-lg object-cover" /> : <span className="h-14 w-14 rounded-lg bg-surface" />}
            <div className="min-w-[220px] flex-1">
              <p>{p.name}</p>
              <p className="text-sm opacity-60">{money(p.price_cents)} · {p.published ? 'In shop' : 'Hidden'} · {p.file_path ? 'File attached' : 'No file'}</p>
            </div>
            <button type="button" className={ghost} onClick={() => setEditing(p.id)}>Edit</button>
          </li>
        ))}
      </ul>
      {count < rows.length && <button type="button" className={`${ghost} mt-5`} onClick={() => setCount(count + 30)}>Show more ({rows.length - count} left)</button>}
    </section>
  )
}
