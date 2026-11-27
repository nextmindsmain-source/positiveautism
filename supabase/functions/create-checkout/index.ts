// Creates the order and a Stripe Checkout page. Prices come from the database, never from the browser.
import { cors, db, json, site } from '../_shared/common.ts'

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  try {
    const { ids } = await req.json()
    const wanted = [...new Set((Array.isArray(ids) ? ids : []).map(Number).filter(Number.isInteger))]
    if (!wanted.length || wanted.length > 60) return json({ error: 'Your cart is empty or too large.' }, 400)
    const key = Deno.env.get('STRIPE_SECRET_KEY')
    if (!site) return json({ error: 'Checkout is not set up yet.' }, 503)

    const supabase = db()
    const { data: products, error } = await supabase.from('products')
      .select('id, name, price_cents, file_path, published').in('id', wanted)
    if (error) throw error
    const ready = products.filter((p) => p.published && p.file_path)
    if (ready.length !== wanted.length) return json({ error: 'One of these ebooks is not available yet. Remove it and try again.' }, 409)

    const total = ready.reduce((n, p) => n + p.price_cents, 0)
    if (total > 0 && !key) return json({ error: 'Card payments are not set up yet.' }, 503)

    const { data: order, error: failed } = await supabase.from('orders').insert({ total_cents: total }).select('id').single()
    if (failed) throw failed
    const { error: itemsFailed } = await supabase.from('order_items')
      .insert(ready.map((p) => ({ order_id: order.id, product_id: p.id, name: p.name, price_cents: p.price_cents })))
    if (itemsFailed) throw itemsFailed

    // free ebooks skip Stripe
    if (total === 0) {
      const session = `free_${crypto.randomUUID()}`
      await supabase.from('orders').update({ status: 'paid', paid_at: new Date().toISOString(), stripe_session_id: session }).eq('id', order.id)
      return json({ url: `${site}/order/${session}` })
    }

    const form = new URLSearchParams({
      mode: 'payment',
      success_url: `${site}/order/{CHECKOUT_SESSION_ID}`,
      cancel_url: `${site}/cart`,
      client_reference_id: order.id,
    })
    ready.filter((p) => p.price_cents > 0).forEach((p, i) => {
      form.set(`line_items[${i}][quantity]`, '1')
      form.set(`line_items[${i}][price_data][currency]`, 'cad')
      form.set(`line_items[${i}][price_data][unit_amount]`, String(p.price_cents))
      form.set(`line_items[${i}][price_data][product_data][name]`, p.name.slice(0, 250))
    })
    const res = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/x-www-form-urlencoded' },
      body: form,
    })
    const session = await res.json()
    if (!res.ok) throw new Error(session.error?.message ?? 'Stripe refused the request')
    const { error: linkFailed } = await supabase.from('orders').update({ stripe_session_id: session.id }).eq('id', order.id)
    if (linkFailed) throw linkFailed
    return json({ url: session.url })
  } catch (err) {
    console.error(err)
    return json({ error: 'Checkout failed. Please try again.' }, 500)
  }
})
