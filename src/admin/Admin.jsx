import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import Login from './Login'
import Stories from './Stories'
import Subscribers from './Subscribers'
import { button, ghost } from './ui'

export default function Admin() {
  const [session, setSession] = useState(undefined)
  const [admin, setAdmin] = useState({ for: null, ok: false, problem: '' })
  const [tab, setTab] = useState('stories')

  useEffect(() => {
    document.title = 'Admin | Positive Autism'
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  const userId = session?.user?.id
  const check = useCallback(() => {
    if (!userId) return
    // the database decides who is an admin; this only picks which screen to show
    supabase.rpc('is_admin').then(({ data, error }) => setAdmin({
      for: userId,
      ok: data === true,
      problem: error ? 'The database is not set up yet. Run supabase/setup.sql in the Supabase SQL Editor.' : '',
    }))
  }, [userId])
  useEffect(check, [check])

  const shell = (children) => <div className="min-h-screen bg-bg text-fg">{children}</div>
  const note = (text, action) => shell(
    <div className="mx-auto max-w-md px-5 py-32 text-center">
      <p className="text-lg">{text}</p>
      {action}
    </div>,
  )

  if (!supabase) return note('Supabase keys are missing. Add them to .env.local and restart the site.')
  if (session === undefined) return note('Loading…')
  if (!session) return shell(<Login />)
  if (admin.for !== userId) return note('Checking your access…')
  if (!admin.ok) {
    return note(admin.problem || 'This account is not an admin.', (
      <div className="mt-6 flex justify-center gap-3">
        <button type="button" className={button} onClick={check}>Try again</button>
        <button type="button" className={ghost} onClick={() => supabase.auth.signOut()}>Sign out</button>
      </div>
    ))
  }

  return shell(
    <>
      <header className="border-b border-fg/10">
        <div className="wrap flex flex-wrap items-center justify-between gap-3 py-4">
          <Link to="/" className="flex items-center gap-3">
            <img src="/img/brand/mark.png" alt="" width="40" height="40" />
            <span className="font-display text-xl font-semibold text-accent">Positive Autism Admin</span>
          </Link>
          <nav aria-label="Admin" className="flex flex-wrap gap-2">
            {['stories', 'subscribers'].map((t) => (
              <button key={t} type="button" aria-pressed={tab === t} onClick={() => setTab(t)} className={`${tab === t ? button : ghost} capitalize`}>{t}</button>
            ))}
            <Link to="/" className={ghost}>View site</Link>
            <button type="button" className={ghost} onClick={() => supabase.auth.signOut()}>Sign out</button>
          </nav>
        </div>
      </header>
      <main id="main" className="wrap py-10">{tab === 'stories' ? <Stories /> : <Subscribers />}</main>
    </>,
  )
}
