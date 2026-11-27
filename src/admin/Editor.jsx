import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { readingMinutes, slugify, toBlocks, toText } from '@/lib/blocks'
import { button, field, ghost } from './ui'

const CATEGORIES = ['News', 'Research', 'Positive News', 'General Autism Info', 'for Parents', 'for Autistic People', 'Neurodiversity', 'Articles']
const empty = () => ({ title: '', slug: '', excerpt: '', image: '', categories: [], date: new Date().toISOString().slice(0, 10), text: '', published: false })

export default function Editor({ id, onClose }) {
  const [story, setStory] = useState(id ? null : empty())
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')

  useEffect(() => {
    if (!id) return
    supabase.from('stories').select('*').eq('id', id).single().then(({ data, error: failed }) => {
      if (failed) setError(failed.message)
      else setStory({ ...data, image: data.image ?? '', text: toText(data.body) })
    })
  }, [id])

  if (!story) return <p role="status">{error || 'Loading…'}</p>
  const set = (key) => (e) => setStory({ ...story, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })

  const upload = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    if (!file.type.startsWith('image/') || file.size > 5 * 1024 * 1024) return setError('Choose a picture under 5 MB.')
    setBusy('Uploading picture…')
    setError('')
    const path = `${crypto.randomUUID()}.${file.name.split('.').pop().toLowerCase()}`
    const { error: failed } = await supabase.storage.from('media').upload(path, file)
    setBusy('')
    if (failed) return setError(failed.message)
    const url = supabase.storage.from('media').getPublicUrl(path).data.publicUrl
    setStory((s) => ({ ...s, image: url }))
  }

  const save = async (e) => {
    e.preventDefault()
    const body = toBlocks(story.text)
    const slug = story.slug || slugify(story.title)
    if (!slug) return setError('Give the story a title.')
    if (story.published && !story.image) return setError('Add a picture before publishing.')
    setBusy('Saving…')
    setError('')
    const row = {
      slug,
      title: story.title.trim(),
      excerpt: story.excerpt.trim() || (body.find(([t]) => t === 'p')?.[1] ?? '').slice(0, 240),
      image: story.image || null,
      categories: story.categories,
      date: story.date,
      minutes: readingMinutes(body),
      body,
      published: story.published,
      updated_at: new Date().toISOString(),
    }
    const query = id ? supabase.from('stories').update(row).eq('id', id) : supabase.from('stories').insert(row)
    const { error: failed } = await query
    setBusy('')
    if (failed) return setError(failed.code === '23505' ? 'Another story already uses this web address. Change it.' : failed.message)
    onClose(true)
  }

  return (
    <form onSubmit={save} className="mx-auto max-w-3xl space-y-5">
      <h1 className="font-display text-4xl font-semibold">{id ? 'Edit story' : 'New story'}</h1>
      <label className="block text-sm">Title<input required value={story.title} onChange={set('title')} className={field} /></label>
      <label className="block text-sm">Web address (leave empty to make one from the title)
        <input value={story.slug} onChange={(e) => setStory({ ...story, slug: e.target.value.toLowerCase().replace(/[^a-z0-9%-]+/g, '-') })} className={field} />
      </label>
      <label className="block text-sm">Short summary<textarea rows="2" value={story.excerpt} onChange={set('excerpt')} className={field} /></label>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-sm">Date<input required type="date" value={story.date} onChange={set('date')} className={field} /></label>
        <label className="block text-sm">Picture<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={upload} className={field} /></label>
      </div>
      {story.image && <img src={story.image} alt="Chosen story picture" className="max-h-64 rounded-2xl object-cover" />}
      <fieldset>
        <legend className="text-sm">Categories</legend>
        <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2">
          {CATEGORIES.map((c) => (
            <label key={c} className="flex min-h-[32px] items-center gap-2">
              <input type="checkbox" checked={story.categories.includes(c)}
                onChange={(e) => setStory({ ...story, categories: e.target.checked ? [...story.categories, c] : story.categories.filter((x) => x !== c) })} />
              {c}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="block text-sm">Story. Leave a blank line between paragraphs. Start a line with ## for a heading, - for a list item.
        <textarea required rows="18" value={story.text} onChange={set('text')} className={`${field} leading-relaxed`} />
      </label>
      <label className="flex items-center gap-3"><input type="checkbox" checked={story.published} onChange={set('published')} /> Published (visible to everyone)</label>
      {error && <p role="alert" className="font-bold text-warm">{error}</p>}
      <div className="flex gap-3">
        <button type="submit" disabled={!!busy} className={button}>{busy || 'Save story'}</button>
        <button type="button" className={ghost} onClick={() => onClose(false)}>Cancel</button>
      </div>
    </form>
  )
}
