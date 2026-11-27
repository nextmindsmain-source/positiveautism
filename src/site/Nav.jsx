import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useSite } from '@/lib/motion'
import { useCart } from '@/shop/store'

const LINKS = [
  ['Stories', '#latest'],
  ['Skills', '#skills'],
  ['Neurodiversity', '#neurodiversity'],
  ['About', '#letter'],
  ['Questions', '#questions'],
]

export default function Nav() {
  const { theme, toggle } = useSite()
  const [solid, setSolid] = useState(false)
  const [open, setOpen] = useState(false)
  const { pathname, hash } = useLocation()
  const { ids } = useCart()

  useEffect(() => {
    const on = () => setSolid(window.scrollY > 40)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  useEffect(() => setOpen(false), [pathname, hash])

  // over the film and article photos the bar is clear and light-on-dark; once scrolled it follows the theme
  const bg = solid || open ? 'bg-bg/90 backdrop-blur-md border-fg/10' : 'on-dark border-transparent'

  return (
    <header className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-500 ${bg}`}>
      <div className="wrap flex h-[72px] items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-3" aria-label="Positive Autism, home">
          <img src="/img/brand/mark.png" alt="" width="40" height="40" />
          <span className="whitespace-nowrap font-display text-lg font-semibold text-accent max-[360px]:sr-only sm:text-2xl">Positive Autism</span>
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-7 lg:flex">
          <Link to="/shop" className="py-2 text-[0.98rem] font-bold text-accent">Shop</Link>
          {LINKS.map(([t, h]) => (
            <Link key={h} to={'/' + h} className="py-2 text-[0.98rem] text-fg/85 transition-colors hover:text-accent">{t}</Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link to="/cart" aria-label={`Cart, ${ids.length} ebooks`} className="relative grid h-11 w-11 shrink-0 place-items-center rounded-full border border-fg/30 hover:border-accent">
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 4h2l2.4 11h10.2L20 8H6" /><circle cx="9" cy="20" r="1.3" /><circle cx="17" cy="20" r="1.3" /></svg>
            {ids.length > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-coral px-1 text-xs font-bold text-night">{ids.length}</span>}
          </Link>
          <button type="button" onClick={toggle} role="switch" aria-checked={theme === 'dark'} aria-label="Dark mode"
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="relative h-11 w-[76px] shrink-0 rounded-full border border-fg/30 transition-colors hover:border-accent">
            <span className={`absolute left-1 top-[3px] grid h-9 w-9 place-items-center rounded-full transition-[transform,background-color] duration-500 ease-soft ${theme === 'dark' ? 'translate-x-8 bg-teal text-night' : 'translate-x-0 bg-amber text-night'}`}>
              {theme === 'dark' ? (
                <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7Z" /></svg>
              ) : (
                <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="4.5" fill="currentColor" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M19 5l-1.4 1.4M6.4 17.6 5 19" /></svg>
              )}
            </span>
          </button>
          <Link to="/#newsletter" className="btn !min-h-[44px] bg-coral text-night text-sm hover:bg-amber max-sm:!hidden">Subscribe</Link>
          <button type="button" className="btn !min-h-[44px] !px-3 border border-fg/30 text-sm sm:!px-4 lg:!hidden" aria-expanded={open} onClick={() => setOpen(!open)}>
            Menu
          </button>
        </div>
      </div>
      {open && (
        <nav aria-label="Mobile" className="wrap flex flex-col pb-4 lg:hidden">
          <Link to="/shop" className="border-t border-fg/10 py-3 font-bold">Shop</Link>
          {[...LINKS, ['Subscribe', '#newsletter']].map(([t, h]) => (
            <Link key={h} to={'/' + h} className="border-t border-fg/10 py-3">{t}</Link>
          ))}
        </nav>
      )}
    </header>
  )
}
