import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import Login from './Login'
import Dashboard from './Dashboard'
import Orders from './Orders'
import Ebooks from './Ebooks'
import Reports from './Reports'
import EmailList from './EmailList'
import Analytics from './Analytics'
import Stories from './Stories'
import Categories from './Categories'
import PagesText from './PagesText'
import Settings from './Settings'
import { button, ghost } from './ui'
import './admin.css'

const MENU = [
  ['', [['dashboard', '◧', 'Dashboard', Dashboard]]],
  ['Store', [['orders', '🧾', 'Orders', Orders], ['ebooks', '📚', 'Ebooks', Ebooks], ['reports', '📈', 'Reports', Reports], ['email', '✉', 'Email list', EmailList]]],
  ['Website', [['analytics', '📊', 'Analytics', Analytics], ['blog', '✍', 'Blog', Stories], ['categories', '🗂', 'Categories', Categories], ['text', '📝', 'Pages and text', PagesText]]],
  ['', [['settings', '⚙', 'Settings', Settings]]],
]
const PAGES = MENU.flatMap(([, items]) => items)

export default function Admin() {
  const [session, setSession] = useState(undefined)
  const [admin, setAdmin] = useState({ for: null, ok: false, problem: '' })
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'dark')
  const [open, setOpen] = useState(false)
  const { hash } = useLocation()
  const [key, , , Page] = PAGES.find(([k]) => `#${k}` === hash) ?? PAGES[0]

  useEffect(() => {
    document.title = 'Admin | Positive Autism'
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])
  useEffect(() => { document.documentElement.dataset.theme = theme }, [theme])
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }) }, [key])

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

  const toggle = () => {
    const next = theme === 'light' ? 'dark' : 'light'
    try { localStorage.setItem('pa-theme', next) } catch { /* private mode */ }
    setTheme(next)
  }

  const shell = (children) => <div className="admin">{children}</div>
  const note = (text, action) => shell(<div className="mx-auto max-w-md px-5 py-32 text-center"><p className="text-lg">{text}</p>{action}</div>)

  if (!supabase) return note('Supabase keys are missing. Add them to .env and restart the site.')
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

  const quiet = 'flex min-h-[44px] items-center gap-3 px-4 text-left opacity-70 hover:opacity-100'

  return shell(
    <div className="lg:grid lg:grid-cols-[260px_minmax(0,1fr)]">
      <aside className="border-b border-fg/10 bg-[var(--side)] p-3 lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:overflow-y-auto lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between">
          <a href="#dashboard" className="flex items-center gap-3 p-2">
            <img src="/img/brand/mark.png" alt="" width="40" height="40" />
            <span className="text-lg font-semibold text-accent">Positive Autism</span>
          </a>
          <button type="button" className={`${ghost} lg:!hidden`} aria-expanded={open} onClick={() => setOpen(!open)}>Menu</button>
        </div>
        <nav aria-label="Admin" className={`${open ? 'block' : 'hidden'} lg:block`}>
          {MENU.map(([group, items], i) => (
            <div key={i} className="mt-4">
              {group && <p className="cap px-4 pb-2">{group}</p>}
              {items.map(([k, icon, label]) => (
                <a key={k} href={`#${k}`} onClick={() => setOpen(false)} aria-current={k === key ? 'page' : undefined}
                  className={`flex min-h-[48px] items-center gap-4 rounded-2xl border-l-[3px] px-4 text-[0.95rem] ${k === key ? 'border-[var(--accent)] bg-fg/5 font-semibold text-accent' : 'border-transparent hover:bg-fg/5'}`}>
                  <span aria-hidden="true" className="w-5 text-center">{icon}</span>{label}
                </a>
              ))}
            </div>
          ))}
        </nav>
        <div className={`${open ? 'flex' : 'hidden'} mt-auto flex-col pt-6 lg:flex`}>
          <Link to="/" className={quiet}>View website ↗</Link>
          <button type="button" className={quiet} onClick={toggle}><span aria-hidden="true">{theme === 'dark' ? '☀' : '☾'}</span>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</button>
          <button type="button" className={quiet} onClick={() => supabase.auth.signOut()}>Sign out</button>
        </div>
      </aside>
      <main id="main" className="min-w-0 p-4 md:p-8 xl:p-10"><div className="mx-auto max-w-[1440px]"><Page email={session.user.email} /></div></main>
    </div>,
  )
}
