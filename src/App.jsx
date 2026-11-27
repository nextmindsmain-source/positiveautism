import { lazy, Suspense, useEffect, useState } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { SiteContext, useMedia } from '@/lib/motion'
import Nav from '@/site/Nav'
import Footer from '@/site/Footer'
import Home from '@/site/Home'
import Story from '@/site/Story'
import Progress from '@/site/Progress'
import Shop from '@/shop/Shop'
import Product from '@/shop/Product'
import Cart, { Order } from '@/shop/Cart'
import { CartContext, useCartState } from '@/shop/store'
import { track } from '@/lib/track'
import { PostsProvider } from '@/lib/content'

const Motes = lazy(() => import('@/site/Motes'))
const Admin = lazy(() => import('@/admin/Admin'))

const readTheme = () => document.documentElement.dataset.theme || 'dark'

export default function App() {
  const [theme, setTheme] = useState(readTheme)
  const still = useMedia('(prefers-reduced-motion: reduce)')
  const { pathname, hash } = useLocation()
  const cart = useCartState()

  useEffect(() => {
    if (!pathname.startsWith('/admin')) track(pathname)
  }, [pathname])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'light' ? '#fff5ea' : '#07191c')
  }, [theme])

  const toggle = () => {
    const next = theme === 'light' ? 'dark' : 'light'
    try { localStorage.setItem('pa-theme', next) } catch { /* private mode */ }
    // a soft cross-fade between the two looks, where the browser supports it
    if (!still && document.startViewTransition) {
      document.startViewTransition(() => { document.documentElement.dataset.theme = next; setTheme(next) })
    } else setTheme(next)
  }

  useEffect(() => {
    const on = () => document.body.classList.toggle('paused', document.hidden)
    document.addEventListener('visibilitychange', on)
    return () => document.removeEventListener('visibilitychange', on)
  }, [])

  useEffect(() => {
    if (hash) requestAnimationFrame(() => document.querySelector(hash)?.scrollIntoView())
    else window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname, hash])

  // the admin area has its own plain layout, without the site header and effects
  if (pathname.startsWith('/admin')) {
    return (
      <Suspense fallback={null}>
        <Admin />
      </Suspense>
    )
  }

  return (
    <SiteContext.Provider value={{ still, theme, toggle }}>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] btn bg-paper text-ink">
        Skip to content
      </a>
      <Suspense fallback={null}>
        <Motes still={still} light={theme === 'light'} />
      </Suspense>
      <CartContext.Provider value={cart}>
      <PostsProvider>
      <Nav />
      <Progress />
      <main id="main" tabIndex={-1} className="relative">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/story/:slug" element={<Story />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/shop/:slug" element={<Product />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/order/:session" element={<Order />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>
      <Footer />
      </PostsProvider>
      </CartContext.Provider>
    </SiteContext.Provider>
  )
}
