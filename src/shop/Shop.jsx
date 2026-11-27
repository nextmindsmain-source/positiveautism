import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { money, useCart, useCatalog } from './store'

export function BuyButton({ product, live, className = '' }) {
  const { ids, add } = useCart()
  // once the store runs on the database, only ebooks with an uploaded file can be bought
  if (live && !product.has_file) return <span className={`btn !min-h-[44px] border border-fg/20 text-sm text-fg/60 ${className}`}>Coming soon</span>
  if (ids.includes(product.id)) return <Link to="/cart" className={`btn !min-h-[44px] border border-accent text-sm text-accent ${className}`}>In cart · view</Link>
  return <button type="button" onClick={() => add(product.id)} className={`btn shine !min-h-[44px] bg-coral text-sm text-night hover:bg-amber ${className}`}>Add to cart</button>
}

export function ProductCard({ product, live }) {
  return (
    <article className="flex flex-col">
      <Link to={`/shop/${product.slug}`} className="group block">
        <div className="shine aspect-square overflow-hidden rounded-2xl bg-surface">
          {product.image && <img src={product.image} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 ease-soft group-hover:scale-105" />}
        </div>
        <p className="label mt-4 text-warm">{product.categories[0] ?? 'Ebook'}</p>
        <h3 className="mt-2 line-clamp-2 font-display text-xl leading-snug group-hover:text-accent">{product.name}</h3>
      </Link>
      <div className="mt-auto flex items-center justify-between gap-3 pt-4">
        <p className="font-bold">{product.price_cents ? money(product.price_cents) : 'Free'}</p>
        <BuyButton product={product} live={live} />
      </div>
    </article>
  )
}

export default function Shop() {
  const { products, live, loading, error } = useCatalog()
  const [params, setParams] = useSearchParams()
  const category = params.get('category') ?? ''
  const [search, setSearch] = useState('')
  const [count, setCount] = useState(24)

  const categories = useMemo(() => {
    const n = {}
    products.forEach((p) => p.categories.forEach((c) => { n[c] = (n[c] ?? 0) + 1 }))
    return Object.entries(n).sort((a, b) => b[1] - a[1])
  }, [products])
  const shown = products.filter((p) => (!category || p.categories.includes(category)) && p.name.toLowerCase().includes(search.trim().toLowerCase()))
  const pick = (c) => { setParams(c ? { category: c } : {}); setCount(24) }
  const chip = (on) => `btn !min-h-[44px] !px-4 border text-sm ${on ? 'border-teal bg-teal text-night' : 'border-fg/20 hover:border-accent'}`

  return (
    <section className="relative z-[2] pb-28 pt-32">
      <div className="wrap">
        <p className="label text-accent">Resources</p>
        <h1 className="h-section mt-4">Ebooks and activities</h1>
        <p className="mt-5 max-w-[58ch] text-lg text-fg/75">Stories and practice materials to build reading, conversation, social and life skills.</p>
        <label className="mt-8 block max-w-lg">
          <span className="sr-only">Search ebooks</span>
          <input type="search" value={search} onChange={(e) => { setSearch(e.target.value); setCount(24) }} placeholder="Search ebooks"
            className="min-h-[52px] w-full rounded-full border border-fg/25 bg-surface px-6 text-fg placeholder:text-fg/50" />
        </label>
        <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Categories">
          <button type="button" aria-pressed={!category} onClick={() => pick('')} className={chip(!category)}>All ({products.length})</button>
          {categories.map(([c, n]) => <button key={c} type="button" aria-pressed={category === c} onClick={() => pick(c)} className={chip(category === c)}>{c} ({n})</button>)}
        </div>

        {loading && <p role="status" className="mt-12">Loading ebooks…</p>}
        {error && <p role="alert" className="mt-12">The ebooks did not load. Please refresh the page.</p>}
        {!loading && !error && !shown.length && <p className="mt-12">No ebooks match. Try another word or category.</p>}
        <div className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {shown.slice(0, count).map((p) => <ProductCard key={p.id} product={p} live={live} />)}
        </div>
        {count < shown.length && (
          <div className="mt-14 text-center">
            <button type="button" onClick={() => setCount(count + 24)} className="btn border border-accent text-accent">Show more ({shown.length - count} left)</button>
          </div>
        )}
      </div>
    </section>
  )
}
