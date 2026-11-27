// Short-lived download links, only for a paid order. The session id in the address is the customer's receipt key.
import { cors, db, json } from '../_shared/common.ts'

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  try {
    const { session } = await req.json()
    if (typeof session !== 'string' || session.length < 20 || session.length > 200) return json({ error: 'Order not found.' }, 404)
    const supabase = db()
    const { data: order } = await supabase.from('orders')
      .select('number, status, total_cents, order_items(name, product_id)').eq('stripe_session_id', session).maybeSingle()
    if (!order) return json({ error: 'Order not found.' }, 404)
    if (order.status !== 'paid') return json({ number: order.number, status: order.status, files: [] })

    const files = await Promise.all(order.order_items.map(async (item) => {
      const { data: product } = await supabase.from('products').select('file_path, slug').eq('id', item.product_id).maybeSingle()
      if (!product?.file_path) return { name: item.name, url: null }
      const ext = product.file_path.split('.').pop()
      const { data } = await supabase.storage.from('ebooks').createSignedUrl(product.file_path, 3600, { download: `${product.slug}.${ext}` })
      return { name: item.name, url: data?.signedUrl ?? null }
    }))
    return json({ number: order.number, status: order.status, total_cents: order.total_cents, files })
  } catch (err) {
    console.error(err)
    return json({ error: 'Something went wrong. Please refresh the page.' }, 500)
  }
})
