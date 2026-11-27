import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { money, useCart, useCatalog } from './store'

const call = async (name, body) => {
  const { data, error } = await supabase.functions.invoke(name, { body })
  if (!error) return data
  // the function's own message, if it sent one
  const detail = await error.context?.json?.().catch(() => null)
  throw new Error(detail?.error ?? '')
}

export default function Cart() {
  const { products, live, loading } = useCatalog()
  const { ids, remove } = useCart()
  const [state, setState] = useState({ busy: false, error: '' })
  const items = ids.map((id) => products.find((p) => p.id === id)).filter(Boolean)
  const total = items.reduce((n, p) => n + p.price_cents, 0)

  const checkout = async () => {
    setState({ busy: true, error: '' })
    try {
      if (!live) throw new Error('Checkout is not switched on yet. Please check back soon.')
      const { url } = await call('create-checkout', { ids: items.map((p) => p.id) })
      window.location.assign(url)
    } catch (err) {
      setState({ busy: false, error: err.message || 'Checkout is not available right now. Please try again later.' })
    }
  }

  return (
    <section className="relative z-[2] min-h-[80vh] pb-28 pt-32">
      <div className="wrap max-w-[900px]">
        <h1 className="h-section">Your cart</h1>
        {loading ? <p role="status" className="mt-8">Loading…</p> : !items.length ? (
          <>
            <p className="mt-8 text-lg">Your cart is empty.</p>
            <Link to="/shop" className="btn mt-6 bg-coral text-night">Browse ebooks</Link>
          </>
        ) : (
          <>
            <ul className="mt-10">
              {items.map((p) => (
                <li key={p.id} className="flex items-center gap-4 border-b border-fg/15 py-4">
                  {p.image && <img src={p.image} alt="" className="h-20 w-20 rounded-xl object-cover" />}
                  <Link to={`/shop/${p.slug}`} className="flex-1 font-display text-lg hover:text-accent">{p.name}</Link>
                  <span className="font-bold">{money(p.price_cents)}</span>
                  <button type="button" onClick={() => remove(p.id)} className="min-h-[44px] px-2 text-sm underline">Remove</button>
                </li>
              ))}
            </ul>
            <p className="mt-8 flex justify-between font-display text-3xl"><span>Total</span><span>{money(total)}</span></p>
            <button type="button" onClick={checkout} disabled={state.busy} className="btn shine mt-8 w-full bg-coral text-night hover:bg-amber disabled:opacity-60">
              {state.busy ? 'Opening secure checkout…' : total ? 'Pay securely with Stripe' : 'Get my free ebooks'}
            </button>
            {state.error && <p role="alert" className="mt-4 font-bold text-warm">{state.error}</p>}
            <p className="mt-4 text-sm text-fg/60">Card details are entered on Stripe's page. This website never sees them.</p>
          </>
        )}
      </div>
    </section>
  )
}

export function Order() {
  const { session } = useParams()
  const { clear } = useCart()
  const [order, setOrder] = useState({ loading: true })
  const [tries, setTries] = useState(0)

  useEffect(() => {
    if (!supabase) return
    let on = true
    let timer
    call('downloads', { session }).then((data) => {
      if (!on) return
      setOrder(data)
      if (data.status === 'paid') clear()
      // Stripe's confirmation can arrive a few seconds after the customer does
      else if (data.status === 'pending' && tries < 15) timer = setTimeout(() => setTries(tries + 1), 2000)
    }).catch((err) => on && setOrder({ error: err.message || 'We could not load this order. Please refresh.' }))
    return () => { on = false; clearTimeout(timer) }
    // clear() is recreated on every render and must not restart the request
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session, tries])

  return (
    <section className="relative z-[2] min-h-[80vh] pb-28 pt-32">
      <div className="wrap max-w-[800px]">
        <h1 className="h-section">{order.status === 'paid' ? 'Thank you' : 'Your order'}</h1>
        {order.loading && <p role="status" className="mt-8">Loading your order…</p>}
        {order.error && <p role="alert" className="mt-8">{order.error}</p>}
        {order.status === 'pending' && <p role="status" className="mt-8">We are waiting for the payment confirmation. This page updates by itself.</p>}
        {order.status === 'refunded' && <p className="mt-8">This order was refunded.</p>}
        {order.status === 'paid' && (
          <>
            <p className="mt-6 text-lg">Order #{order.number}. Save this page's address: it is how you download your ebooks again. Each link works for one hour, and refreshing the page makes new ones.</p>
            <ul className="mt-8">
              {order.files.map((f) => (
                <li key={f.name} className="flex flex-wrap items-center justify-between gap-4 border-b border-fg/15 py-4">
                  <span className="font-display text-lg">{f.name}</span>
                  {f.url ? <a href={f.url} className="btn bg-teal text-night">Download</a> : <span>Please email hello@positiveautism.org for this file.</span>}
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  )
}
