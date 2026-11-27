import { useState } from 'react'
import { useStats } from './data'
import Range from './Range'

export default function Analytics() {
  const [days, setDays] = useState(30)
  const { data, error } = useStats(days)
  const max = Math.max(1, ...(data?.series ?? []).map((d) => d.visitors))
  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-3"><h1 className="text-4xl font-bold">Analytics</h1><Range days={days} setDays={setDays} /></div>
      {error && <p role="alert" className="card mt-5 p-5">{error}</p>}
      {data && (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {[['Visitors', data.current.visitors], ['Page views', data.current.views]].map(([l, v]) => <div key={l} className="card p-5"><p className="cap">{l}</p><p className="num mt-1 text-4xl font-bold">{v}</p></div>)}
          </div>
          <div className="card mt-6 p-6">
            <h2 className="text-xl font-bold">Visitors per day</h2>
            <div className="mt-4 flex h-40 items-end gap-px">
              {data.series.map((d) => <div key={d.day} title={`${d.day}: ${d.visitors}`} className="flex-1 rounded-t bg-[var(--accent)]" style={{ height: `${(d.visitors / max) * 100}%` }} />)}
            </div>
          </div>
          <div className="card mt-6 overflow-x-auto p-6">
            <h2 className="text-xl font-bold">Pages</h2>
            <table className="mt-3"><thead><tr><th>Page</th><th>Views</th><th>Visitors</th></tr></thead>
              <tbody>{data.pages.map((p) => <tr key={p.path}><td className="break-all">{p.path}</td><td>{p.views}</td><td>{p.visitors}</td></tr>)}</tbody></table>
          </div>
          <p className="mt-4 text-sm opacity-70">Counted with a random id stored in each visitor's browser. Visitors who ask browsers not to track are skipped.</p>
        </>
      )}
    </section>
  )
}
