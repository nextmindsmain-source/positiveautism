import { useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { button, field } from './ui'

export default function Login() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    setBusy(true)
    setError('')
    const { error: failed } = await supabase.auth.signInWithPassword({ email: form.get('email'), password: form.get('password') })
    setBusy(false)
    if (failed) setError(failed.message)
  }

  return (
    <main id="main" className="grid min-h-screen place-items-center px-5 py-16">
      <form onSubmit={submit} className="w-full max-w-sm rounded-3xl border border-fg/15 bg-surface p-8 shadow-2xl">
        <img src="/img/brand/mark.png" alt="" width="72" height="72" className="float mx-auto" />
        <h1 className="mt-4 text-center font-display text-3xl font-semibold">Admin sign in</h1>
        <label className="mt-8 block text-sm">Email
          <input required type="email" name="email" autoComplete="username" className={field} />
        </label>
        <label className="mt-4 block text-sm">Password
          <input required type="password" name="password" autoComplete="current-password" className={field} />
        </label>
        {error && <p role="alert" className="mt-4 text-sm font-bold text-warm">{error}</p>}
        <button type="submit" disabled={busy} className={`${button} mt-6 w-full`}>{busy ? 'Signing in…' : 'Sign in'}</button>
        <p className="mt-5 text-center text-sm"><Link to="/" className="underline">Back to the website</Link></p>
      </form>
    </main>
  )
}
