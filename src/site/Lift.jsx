import { useEffect, useRef, useState } from 'react'
import { useSite } from '@/lib/motion'

const TRUTHS = [
  ['Understand.', 'See the world the way they sense it.'],
  ['Build skills.', 'One small, fun activity at a time.'],
  ['Belong.', 'Accepted as they are, in every room.'],
]

export default function Lift() {
  const { still } = useSite()
  const [p, setP] = useState(0)
  const holding = useRef(false)
  const value = useRef(0)
  const raf = useRef(null)
  const done = still || p >= 1
  const shown = still ? 1 : p

  const run = () => {
    if (raf.current) return
    let last = performance.now()
    const step = (now) => {
      const dt = (now - last) / 1000
      last = now
      value.current = Math.min(1, Math.max(0, value.current + (holding.current ? dt / 2.2 : -dt / 1.4)))
      if (value.current >= 1) holding.current = false
      setP(value.current)
      const rest = value.current >= 1 || (!holding.current && value.current <= 0)
      raf.current = rest ? null : requestAnimationFrame(step)
    }
    raf.current = requestAnimationFrame(step)
  }
  const press = () => { if (value.current < 1) { holding.current = true; run() } }
  const release = () => { if (value.current < 1) { holding.current = false; run() } }
  const key = (fn) => (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) fn() } }
  useEffect(() => () => cancelAnimationFrame(raf.current), [])

  return (
    <section className="relative z-[2] overflow-hidden py-24 text-center md:py-32">
      <div className="wrap">
        <p className="label text-accent">A moment together</p>
        <h2 className="h-section mt-4">It takes holding on.</h2>
        <div className="relative mx-auto mt-6 h-[340px] max-w-[420px]" aria-hidden="true">
          <div className="absolute inset-x-10 top-4 h-60 rounded-full bg-teal blur-3xl" style={{ opacity: 0.08 + shown * 0.32 }} />
          <img src="/img/brand/mark.png" alt="" className="relative mx-auto w-[260px]" style={{ transform: `translateY(${60 - shown * 60}px) scale(${0.86 + shown * 0.22})`, filter: `saturate(${0.25 + shown * 0.75})` }} />
        </div>
        <button type="button" onPointerDown={press} onPointerUp={release} onPointerLeave={release} onPointerCancel={release}
          onKeyDown={key(press)} onKeyUp={key(release)} onBlur={release} onContextMenu={(e) => e.preventDefault()}
          className="btn relative touch-none select-none overflow-hidden border-2 border-teal !px-10">
          <span aria-hidden="true" className="absolute inset-0 origin-left bg-teal" style={{ transform: `scaleX(${shown})` }} />
          <span className={`relative ${shown > 0.5 ? 'text-night' : ''}`}>{done ? 'You lifted it' : 'Press and hold to lift the heart'}</span>
        </button>
        <ul className="mt-14 grid gap-8 md:grid-cols-3">
          {TRUTHS.map(([t, s], i) => {
            const on = shown >= (i + 1) / 3 - 0.01
            return (
              <li key={t} className={`transition-[opacity,transform] duration-700 ease-soft ${on ? 'opacity-100' : 'translate-y-3 opacity-35'}`}>
                <h3 className="font-display text-3xl text-warm">{t}</h3>
                <p className="mt-2 text-fg/80">{s}</p>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
