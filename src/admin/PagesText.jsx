import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { DEFAULT_TEXT } from '@/lib/text'
import { useLoad } from './data'
import { button, field, ghost } from './ui'

const LABELS = { quote: "Director's quote", letter: "Director's letter (blank line between paragraphs)", signature: 'Signature', newsletter: 'Newsletter heading', q1: 'Question 1', a1: 'Answer 1', q2: 'Question 2', a2: 'Answer 2', q3: 'Question 3', a3: 'Answer 3', q4: 'Question 4', a4: 'Answer 4' }

const load = async () => {
  const { data, error } = await supabase.from('site_settings').select('value').eq('key', 'public_text').maybeSingle()
  if (error) throw error
  return { ...DEFAULT_TEXT, ...data?.value }
}

function Form({ initial }) {
  const [text, setText] = useState(initial)
  const [message, setMessage] = useState('')
  const save = async (e) => {
    e.preventDefault()
    const { error } = await supabase.from('site_settings').upsert({ key: 'public_text', value: text })
    setMessage(error ? error.message : 'Saved. Refresh the website to see it.')
  }
  return (
    <form onSubmit={save} className="card mt-6 max-w-3xl space-y-4 p-6">
      {Object.entries(LABELS).map(([k, label]) => (
        <label key={k} className="block text-sm">{label}
          <textarea required rows={k === 'letter' ? 9 : k.startsWith('a') || k === 'quote' ? 3 : 1} value={text[k]} onChange={(e) => setText({ ...text, [k]: e.target.value })} className={field} />
        </label>
      ))}
      <div className="flex flex-wrap gap-3">
        <button type="submit" className={button}>Save text</button>
        <button type="button" className={ghost} onClick={() => setText(DEFAULT_TEXT)}>Restore original wording</button>
      </div>
      {message && <p role="status">{message}</p>}
    </form>
  )
}

export default function PagesText() {
  const { data, error } = useLoad(load)
  return (
    <section>
      <h1 className="text-4xl font-bold">Pages and text</h1>
      <p className="mt-3 opacity-70">Change the wording on the homepage. Articles are edited under Blog.</p>
      {error && <p role="alert" className="card mt-5 p-5">{error}</p>}
      {data && <Form initial={data} />}
    </section>
  )
}
