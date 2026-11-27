import { useCallback, useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { money } from '@/shop/store'
import { useStats } from './data'
import Range from './Range'
import { button, field } from './ui'

function Spark({ values }) {
  const max = Math.max(...values)
  if (!max || values.length < 2) return <div className="h-9" />
  const points = values.map((v, i) => `${(i / (values.length - 1)) * 100},${34 - (v / max) * 30}`).join(' ')
  return (
    <svg aria-hidden="true" viewBox="0 0 100 36" preserveAspectRatio="none" className="block h-9 w-full">
      <polyline points={points} fill="none" stroke="var(--accent)" strokeWidth="2.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </svg>
  )
}

function Change({ now, before }) {
  if (!before) return <><b className="text-[var(--good)]">{now ? 'new' : '–'}</b> vs previous</>
  const pct = Math.round(((now - before) / before) * 100)
  return <><b className={pct >= 0 ? 'text-[var(--good)]' : 'text-pink'}>{pct >= 0 ? '+' : ''}{pct}%</b> vs previous</>
}

function Chart({ series }) {
  const maxSales = Math.max(1, ...series.map((d) => d.sales))
  const maxVisitors = Math.max(1, ...series.map((d) => d.visitors))
  const n = series.length
  const step = 1000 / n
  return (
    <>
      <svg role="img" aria-label="Daily sales as bars and visitors as a line" viewBox="0 0 1000 260" preserveAspectRatio="none" className="mt-4 block h-64 w-full">
        {series.map((d, i) => (
          <g key={d.day}>
            <title>{`${d.day}: ${money(d.sales)} sales, ${d.visitors} visitors`}</title>
            <rect x={i * step + step * 0.08} y="0" width={step * 0.84} height="260" rx="4" fill="var(--fg)" opacity="0.05" />
            {d.sales > 0 && <rect x={i * step + step * 0.08} y={260 - (d.sales / maxSales) * 250} width={step * 0.84} height={(d.sales / maxSales) * 250} rx="4" fill="var(--accent)" />}
          </g>
        ))}
        {n > 1 && <polyline fill="none" stroke="var(--warm)" strokeWidth="2" vectorEffect="non-scaling-stroke" style={{ pointerEvents: 'none' }}
          points={series.map((d, i) => `${i * step + step / 2},${256 - (d.visitors / maxVisitors) * 240}`).join(' ')} />}
      </svg>
      <p className="mt-3 flex flex-wrap gap-5 text-xs opacity-70">
        <span><span className="mr-2 inline-block h-2 w-3 rounded bg-[var(--accent)]" />Sales (highest {money(maxSales === 1 ? 0 : maxSales)})</span>
        <span><span className="mr-2 inline-block h-2 w-3 rounded bg-[var(--warm)]" />Visitors (highest {Math.max(0, ...series.map((d) => d.visitors))})</span>
        <span className="ml-auto">{series[0]?.day} to {series[n - 1]?.day}</span>
      </p>
    </>
  )
}

function Goal({ sales }) {
  const [goal, setGoal] = useState(null)
  const [input, setInput] = useState('')
  const [error, setError] = useState('')
  useEffect(() => {
    supabase.from('site_settings').select('value').eq('key', 'monthly_goal').maybeSingle().then(({ data }) => data && setGoal(Number(data.value)))
  }, [])
  const save = async (e) => {
    e.preventDefault()
    const value = Math.round(Number(input) * 100)
    if (!(value > 0)) return setError('Enter an amount above zero.')
    const { error: failed } = await supabase.from('site_settings').upsert({ key: 'monthly_goal', value })
    setError(failed?.message ?? '')
    if (!failed) { setGoal(value); setInput('') }
  }
  const pct = goal ? Math.min(100, (sales / goal) * 100) : 0
  return (
    <section className="card p-6">
      <div className="flex items-baseline justify-between border-b border-fg/10 pb-4">
        <h2 className="text-xl font-bold">Monthly goal</h2>
        <span className="text-xs opacity-65">{new Date().toLocaleDateString('en-CA', { month: 'long' })}</span>
      </div>
      <div className="mt-6 h-3 overflow-hidden rounded-full bg-fg/10" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin="0" aria-valuemax="100">
        <div className="h-full rounded-full bg-[var(--accent)] transition-[width] duration-700" style={{ width: `${pct}%` }} />
      </div>
      <p className="mt-5 text-lg"><b>{money(sales, true)}</b> {goal ? `of ${money(goal, true)} this month` : 'so far this month'}</p>
      <form onSubmit={save} className="mt-5">
        <label className="block text-sm">Set a monthly goal (CAD)
          <input type="number" min="1" step="1" value={input} onChange={(e) => setInput(e.target.value)} placeholder="e.g. 500" className={field} />
        </label>
        <button type="submit" disabled={!input} className={`${button} mt-3`}>Save goal</button>
        {error && <p role="alert" className="mt-2 text-sm">{error}</p>}
      </form>
    </section>
  )
}

export default function Dashboard() {
  const [days, setDays] = useState(30)
  const { data, error, at, reload } = useStats(days)
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])
  const refresh = useCallback(() => reload(), [reload])

  const hour = new Date(now).getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
  const c = data?.current
  const p = data?.previous
  const series = data?.series ?? []
  const avg = (t) => (t?.orders ? t.sales / t.orders : 0)
  const conv = (t) => (t?.visitors ? (t.orders / t.visitors) * 100 : 0)
  const label = days === 1 ? 'today' : `in the last ${days} days`

  const cards = c ? [
    ['Net sales', money(c.sales, true), c.sales, p.sales, series.map((d) => d.sales)],
    ['Orders', c.orders, c.orders, p.orders, series.map((d) => d.orders)],
    ['Average order', money(avg(c), true), avg(c), avg(p)],
    ['Visitors', c.visitors, c.visitors, p.visitors, series.map((d) => d.visitors)],
    ['Conversion', `${conv(c).toFixed(1)}%`, conv(c), conv(p)],
    ['Abandoned', c.abandoned, c.abandoned, p.abandoned],
  ] : []

  return (
    <>
      <section className="hero flex flex-wrap items-center justify-between gap-6 p-7 md:p-10">
        <div>
          <p className="cap !opacity-90">{new Date(now).toLocaleDateString('en-CA', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
          <h1 className="mt-2 text-4xl font-bold md:text-6xl">{greeting} <span aria-hidden="true">👋</span></h1>
          <p className="mt-3">{c ? `${c.orders} order${c.orders === 1 ? '' : 's'} and ${money(c.sales, true)} in sales ${label}. ${c.visitors} visitor${c.visitors === 1 ? '' : 's'}.` : 'Loading your numbers…'}</p>
        </div>
        <div className="flex flex-col items-end gap-3">
          <Range days={days} setDays={setDays} onHero />
          <button type="button" onClick={refresh} className="btn !min-h-[44px] border border-white/50 text-sm">↻ Refresh</button>
          <p className="cap !opacity-90">
            <span className="mr-2 inline-block h-2 w-2 rounded-full bg-[#7dffb0]" />
            {at ? `Live · updated ${Math.max(0, Math.round((now - at) / 1000))}s ago` : 'Connecting'}
          </p>
        </div>
      </section>

      {error && <p role="alert" className="card mt-5 p-5">{error}</p>}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">
        {cards.map(([name, shown, value, before, spark]) => (
          <article key={name} className="card overflow-hidden pt-5">
            <div className="px-5">
              <h2 className="cap !font-[var(--font-mono)] !tracking-[0.18em]">{name}</h2>
              <p className="num mt-1 text-4xl font-bold">{shown}</p>
              <p className="mt-1 text-sm opacity-80"><Change now={value} before={before} /></p>
            </div>
            <Spark values={spark ?? []} />
          </article>
        ))}
      </div>

      {data && (
        <div className="mt-6 grid gap-6 xl:grid-cols-[2fr_1fr]">
          <section className="card p-6">
            <div className="flex items-baseline justify-between border-b border-fg/10 pb-4">
              <h2 className="text-xl font-bold">Sales and visitors, {days === 1 ? 'today' : `last ${days} days`}</h2>
              <span className="text-xs opacity-65">{money(c.sales, true)} net</span>
            </div>
            <Chart series={series} />
          </section>
          <Goal sales={data.month_sales} />
          <section className="card p-6">
            <h2 className="text-xl font-bold">Best sellers</h2>
            {!data.products.length ? <p className="mt-4 opacity-70">No sales in this period yet.</p> : (
              <ul className="mt-3">{data.products.slice(0, 6).map((x) => <li key={x.name} className="flex justify-between gap-4 border-b border-fg/10 py-3"><span>{x.name}</span><b>{money(x.sales, true)}</b></li>)}</ul>
            )}
          </section>
          <section className="card p-6">
            <h2 className="text-xl font-bold">Top pages</h2>
            {!data.pages.length ? <p className="mt-4 opacity-70">No visits recorded yet.</p> : (
              <ul className="mt-3">{data.pages.slice(0, 6).map((x) => <li key={x.path} className="flex justify-between gap-4 border-b border-fg/10 py-3"><span className="truncate">{x.path}</span><b>{x.views}</b></li>)}</ul>
            )}
          </section>
        </div>
      )}
    </>
  )
}
