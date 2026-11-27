import { useState } from 'react'
import { money } from '@/shop/store'
import { useStats } from './data'
import Range from './Range'
import { downloadCsv, ghost } from './ui'

export default function Reports() {
  const [days, setDays] = useState(30)
  const { data, error } = useStats(days)
  const sold = data?.products ?? []
  const selling = (data?.series ?? []).filter((d) => d.orders > 0).reverse()
  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-3"><h1 className="text-4xl font-bold">Reports</h1><Range days={days} setDays={setDays} /></div>
      {error && <p role="alert" className="card mt-5 p-5">{error}</p>}
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <div className="card p-6">
          <div className="flex justify-between gap-3"><h2 className="text-xl font-bold">Sales by ebook</h2>
            <button type="button" className={ghost} disabled={!sold.length} onClick={() => downloadCsv('sales-by-ebook.csv', ['ebook', 'sold', 'sales'], sold.map((x) => [x.name, x.sold, (x.sales / 100).toFixed(2)]))}>CSV</button></div>
          <table className="mt-3"><thead><tr><th>Ebook</th><th>Sold</th><th>Sales</th></tr></thead>
            <tbody>{sold.map((x) => <tr key={x.name}><td>{x.name}</td><td>{x.sold}</td><td>{money(x.sales)}</td></tr>)}</tbody></table>
          {data && !sold.length && <p className="mt-3 opacity-70">No sales in this period yet.</p>}
        </div>
        <div className="card p-6">
          <div className="flex justify-between gap-3"><h2 className="text-xl font-bold">Sales by day</h2>
            <button type="button" className={ghost} disabled={!selling.length} onClick={() => downloadCsv('sales-by-day.csv', ['day', 'orders', 'sales'], selling.map((d) => [d.day, d.orders, (d.sales / 100).toFixed(2)]))}>CSV</button></div>
          <table className="mt-3"><thead><tr><th>Day</th><th>Orders</th><th>Sales</th></tr></thead>
            <tbody>{selling.map((d) => <tr key={d.day}><td>{d.day}</td><td>{d.orders}</td><td>{money(d.sales)}</td></tr>)}</tbody></table>
          {data && !selling.length && <p className="mt-3 opacity-70">No sales in this period yet.</p>}
        </div>
      </div>
    </section>
  )
}
