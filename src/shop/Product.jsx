import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { money, useCatalog } from './store'
import { BuyButton, ProductCard } from './Shop'

export default function Product() {
  const { slug } = useParams()
  const { products, live, loading } = useCatalog()
  const product = products.find((p) => p.slug === slug)
  const [text, setText] = useState({ slug: null, lines: [] })

  useEffect(() => {
    if (!product) return
    let on = true
    const request = live
      ? supabase.from('products').select('description').eq('slug', product.slug).single().then(({ data }) => data?.description ?? [])
      : fetch(`/data/product/${product.slug}.json`).then((r) => (r.ok ? r.json() : []))
    request.catch(() => []).then((lines) => on && setText({ slug: product.slug, lines }))
    return () => { on = false }
  }, [product, live])

  if (!product) {
    return (
      <div className="wrap relative z-[2] py-40 text-center">
        <p role="status">{loading ? 'Loading…' : 'We could not find that ebook.'}</p>
        <Link to="/shop" className="btn mt-6 bg-coral text-night">All ebooks</Link>
      </div>
    )
  }
  const related = products.filter((p) => p.id !== product.id && p.categories[0] === product.categories[0]).slice(0, 4)

  return (
    <section className="relative z-[2] pb-28 pt-32">
      <div className="wrap">
        <Link to="/shop" className="label text-accent">← All ebooks</Link>
        <div className="mt-8 grid items-start gap-12 lg:grid-cols-[1fr_1.1fr]">
          {product.image
            ? <img src={product.image} alt={`Cover of ${product.name}`} className="w-full rounded-3xl lg:sticky lg:top-28" />
            : <div className="aspect-square rounded-3xl bg-surface" />}
          <div>
            <p className="label text-warm">{product.categories.join(' · ')}</p>
            <h1 className="mt-4 font-display text-[clamp(2rem,3.6vw,3.2rem)] font-semibold leading-tight">{product.name}</h1>
            <div className="mt-6 flex flex-wrap items-center gap-5">
              <p className="font-display text-4xl">{product.price_cents ? money(product.price_cents) : 'Free'}</p>
              <BuyButton product={product} live={live} />
            </div>
            <p className="mt-3 text-sm text-fg/60">Digital download. Prices in Canadian dollars.</p>
            <div className="mt-8 max-w-[65ch] space-y-4 text-lg leading-relaxed text-fg/85">
              {text.slug === product.slug && text.lines.map((line, i) => <p key={i}>{line}</p>)}
            </div>
          </div>
        </div>
        {related.length > 0 && (
          <>
            <h2 className="h-section mt-24">You may also like</h2>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{related.map((p) => <ProductCard key={p.id} product={p} live={live} />)}</div>
          </>
        )}
      </div>
    </section>
  )
}
