import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

export const money = (cents, short) =>
  new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD', currencyDisplay: 'narrowSymbol', ...(short && cents % 100 === 0 ? { minimumFractionDigits: 0 } : {}) }).format((cents || 0) / 100)

const FIELDS = 'id,slug,name,summary,price_cents,image,categories,has_file'

// products from the database once they have been imported, otherwise the built-in list
async function loadCatalog() {
  if (supabase) {
    const all = []
    for (let from = 0; ; from += 1000) {
      const { data, error } = await supabase.from('products').select(FIELDS).eq('published', true).order('id', { ascending: false }).range(from, from + 999)
      if (error) break
      all.push(...data)
      if (data.length < 1000) break
    }
    if (all.length) return { products: all, live: true }
  }
  const res = await fetch('/data/products.json')
  if (!res.ok) throw new Error('catalog')
  return { products: await res.json(), live: false }
}

let cache = null
export function useCatalog() {
  const [state, setState] = useState({ products: [], live: false, loading: true, error: false })
  useEffect(() => {
    let on = true
    cache ??= loadCatalog()
    cache.then((c) => on && setState({ ...c, loading: false, error: false }))
      .catch(() => { cache = null; if (on) setState({ products: [], live: false, loading: false, error: true }) })
    return () => { on = false }
  }, [])
  return state
}

export const CartContext = createContext({ ids: [], add: () => {}, remove: () => {}, clear: () => {} })
export const useCart = () => useContext(CartContext)

export function useCartState() {
  const [ids, setIds] = useState(() => {
    try { return JSON.parse(localStorage.getItem('pa-cart')) || [] } catch { return [] }
  })
  useEffect(() => {
    try { localStorage.setItem('pa-cart', JSON.stringify(ids)) } catch { /* private mode */ }
  }, [ids])
  return {
    ids,
    add: (id) => setIds((l) => (l.includes(id) ? l : [...l, id])),
    remove: (id) => setIds((l) => l.filter((x) => x !== id)),
    clear: () => setIds([]),
  }
}
