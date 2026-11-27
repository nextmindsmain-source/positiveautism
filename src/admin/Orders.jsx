import { useState } from 'react'
import { money } from '@/shop/store'
import { fetchAll, useLoad } from './data'
import { downloadCsv, ghost } from './ui'

const load = () => fetchAll('orders', 'id,number,email,name,status,total_cents,created_at,order_items(name,price_cents)', 'created_at')

export default function Orders() {
  const { data, error, reload } = useLoad(load)
  const [status, setStatus] = useState('paid')
  const rows = (data ?? []).filter((o) => status === 'all' || o.status === status)
  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-4xl font-bold">Orders</h1>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={ghost} onClick={reload}>Refresh</button>
          <button type="button" className={ghost} disabled={!rows.length} onClick={() => downloadCsv('orders.csv', ['order', 'date', 'status', 'name', 'email', 'total', 'items'],
            rows.map((o) => [o.number, o.created_at, o.status, o.name, o.email, (o.total_cents / 100).toFixed(2), o.order_items.map((i) => i.name).join('; ')]))}>Download CSV</button>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        {[['paid', 'Paid'], ['pending', 'Not finished'], ['refunded', 'Refunded'], ['all', 'All']].map(([v, l]) => (
          <button key={v} type="button" aria-pressed={status === v} onClick={() => setStatus(v)} className={`${ghost} ${status === v ? '!border-accent text-accent' : ''}`}>{l}</button>
        ))}
      </div>
      {error && <p role="alert" className="card mt-5 p-5">{error}</p>}
      <div className="card mt-5 overflow-x-auto p-4">
        <table>
          <thead><tr><th>Order</th><th>Date</th><th>Customer</th><th>Ebooks</th><th>Status</th><th>Total</th></tr></thead>
          <tbody>
            {rows.map((o) => (
              <tr key={o.id}>
                <td>#{o.number}</td>
                <td>{new Date(o.created_at).toLocaleString('en-CA')}</td>
                <td>{o.name}<br /><span className="text-sm opacity-65">{o.email ?? '–'}</span></td>
                <td className="text-sm">{o.order_items.map((i, n) => <div key={n}>{i.name}</div>)}</td>
                <td>{o.status === 'pending' ? 'Not finished' : o.status}</td>
                <td><b>{money(o.total_cents)}</b></td>
              </tr>
            ))}
          </tbody>
        </table>
        {data && !rows.length && <p className="p-4 opacity-70">No orders here yet.</p>}
      </div>
      <p className="mt-4 text-sm opacity-70">Refunds are made in your Stripe dashboard. A full refund updates the order here.</p>
    </section>
  )
}
