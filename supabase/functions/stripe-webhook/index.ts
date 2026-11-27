// Stripe calls this when money moves. The signature proves the call really is from Stripe.
import { db } from '../_shared/common.ts'

const hex = (buf: ArrayBuffer) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')

const same = (a: string, b: string) => {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

async function verified(body: string, header: string, secret: string) {
  const parts = header.split(',').map((p) => p.split('='))
  const time = parts.find(([k]) => k === 't')?.[1]
  if (!time || Math.abs(Date.now() / 1000 - Number(time)) > 300) return false
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const expected = hex(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(`${time}.${body}`)))
  return parts.some(([k, v]) => k === 'v1' && same(v, expected))
}

Deno.serve(async (req) => {
  const secret = Deno.env.get('STRIPE_WEBHOOK_SECRET')
  const body = await req.text()
  if (!secret || !(await verified(body, req.headers.get('stripe-signature') ?? '', secret))) {
    return new Response('bad signature', { status: 400 })
  }
  const event = JSON.parse(body)
  const object = event.data.object
  const supabase = db()
  let error = null

  if (['checkout.session.completed', 'checkout.session.async_payment_succeeded'].includes(event.type) && object.payment_status === 'paid') {
    ;({ error } = await supabase.from('orders').update({
      status: 'paid',
      paid_at: new Date().toISOString(),
      email: object.customer_details?.email ?? null,
      name: object.customer_details?.name ?? null,
    }).eq('stripe_session_id', object.id).eq('status', 'pending'))
  }

  // a full refund: find the checkout session that owns this payment
  if (event.type === 'charge.refunded' && object.refunded && object.payment_intent) {
    const res = await fetch(`https://api.stripe.com/v1/checkout/sessions?payment_intent=${object.payment_intent}`, {
      headers: { Authorization: `Bearer ${Deno.env.get('STRIPE_SECRET_KEY')}` },
    })
    const found = (await res.json()).data?.[0]
    if (found) ({ error } = await supabase.from('orders').update({ status: 'refunded' }).eq('stripe_session_id', found.id))
  }

  // a 500 makes Stripe try again later
  return error ? new Response('database error', { status: 500 }) : new Response('ok')
})
