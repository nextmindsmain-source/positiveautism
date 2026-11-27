import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useMedia } from '@/lib/motion'

const HeroDepth = lazy(() => import('./HeroDepth'))

const VIDEO = '/media/hero-scrub.mp4'
const POSTER = '/media/hero-poster.jpg'
const ENDING = '/media/hero-ending.jpg'

const BANDS = [
  { range: [0, 0.2], title: 'Every mind has its own sky.', sub: 'Positive Autism is a magazine for families, educators and autistic people.' },
  { range: [0.26, 0.47], title: 'A diagnosis can feel like fog.', sub: 'Your child is still your child.', fx: 'band-blur' },
  { range: [0.53, 0.73], title: 'Look for the strengths.', sub: 'They are there, and they can grow.', fx: 'band-drift' },
  { range: [0.8, 1], title: 'Lift them. Together.', sub: 'Research, tools and real stories from people who live it.', cta: true },
]

const smooth = (p, a, b) => {
  const t = Math.min(1, Math.max(0, (p - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

const Cta = () => (
  <div className="after mt-8 flex flex-wrap gap-3 pointer-events-auto">
    <Link to="/#latest" className="btn shine bg-coral text-night hover:bg-amber">Start reading</Link>
    <Link to="/#letter" className="btn border border-paper/50 hover:border-teal hover:text-teal">Why we exist</Link>
  </div>
)

function Still() {
  return (
    <section className="on-dark film-static" aria-label="Introduction">
      <img src={ENDING} onError={(e) => { e.currentTarget.src = POSTER }} alt="" className="film-media" />
      <div className="film-scrim" />
      <div className="absolute inset-0 bg-gradient-to-t from-night via-night/60 to-transparent" />
      <div className="wrap relative pb-16 pt-32">
        <h1 className="font-display text-[clamp(3rem,9vw,7rem)] font-semibold leading-[0.98]">Lift them.<br />Together.</h1>
        <p className="mt-5 max-w-[34ch] text-lg text-paper/90">Research, tools and real stories for autistic people and those who love them.</p>
        <div style={{ '--k': 2 }}><Cta /></div>
      </div>
    </section>
  )
}

function Scrub() {
  const root = useRef(null)
  const video = useRef(null)
  const [progress, setProgress] = useState(0)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const [active, setActive] = useState(true)
  const progressRef = useRef(0)

  useEffect(() => {
    const el = root.current
    const vid = video.current
    const bands = [...el.querySelectorAll('.band')].map((node) => ({ node, op: -1, k: -1 }))
    const abort = new AbortController()
    let target = 0, shown = 0, raf = null, last = 0, busy = false, pending = null, onScreen = true, url = null
    const loadStart = performance.now()

    const read = () => {
      const r = el.getBoundingClientRect()
      return Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - window.innerHeight)))
    }
    const seek = (p) => {
      if (!vid.duration) return
      const t = p * (vid.duration - 0.05)
      if (busy) { pending = p; return }
      if (Math.abs(vid.currentTime - t) < 0.01) return
      busy = true
      vid.currentTime = t
    }
    const paint = (p, now) => {
      progressRef.current = p
      bands.forEach((b, i) => {
        const [a, z] = BANDS[i].range
        const f = Math.min(0.025, (z - a) / 3)
        const op = (i === 0 ? 1 : smooth(p, a, a + f)) * (i === BANDS.length - 1 ? 1 : 1 - smooth(p, z - f, z))
        let k = Math.min(1, Math.max(0, (p - a) / Math.min(0.035, (z - a) * 0.35)))
        if (i === 0) k = Math.max(k, Math.min(1, (now - loadStart) / 1400))
        k *= 1.6
        if (Math.abs(op - b.op) > 0.005) {
          b.op = op
          b.node.style.opacity = op.toFixed(3)
          b.node.style.visibility = op < 0.01 ? 'hidden' : 'visible'
        }
        if (Math.abs(k - b.k) > 0.008) { b.k = k; b.node.style.setProperty('--k', k.toFixed(3)) }
      })
    }
    const tick = (now) => {
      const dt = Math.min(100, now - (last || now))
      last = now
      shown += (target - shown) * (1 - Math.pow(1 - 0.16, dt / 16.667))
      const intro = now - loadStart < 1500
      if (Math.abs(target - shown) < 0.0005 && !intro) { shown = target; raf = null; last = 0 }
      else raf = requestAnimationFrame(tick)
      seek(shown)
      paint(shown, now)
    }
    const wake = () => {
      target = read()
      if (raf === null && onScreen) raf = requestAnimationFrame(tick)
    }
    const onSeeked = () => {
      busy = false
      if (pending !== null) { const p = pending; pending = null; seek(p) }
    }
    const onError = () => { busy = false; pending = null }

    vid.addEventListener('seeked', onSeeked)
    vid.addEventListener('error', onError)
    window.addEventListener('scroll', wake, { passive: true })
    window.addEventListener('resize', wake)
    const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; setActive(onScreen); if (onScreen) wake() })
    io.observe(el)
    paint(read(), performance.now())
    wake()

    ;(async () => {
      let watchdog = setTimeout(() => abort.abort('stall'), 20000)
      try {
        const res = await fetch(VIDEO, { signal: abort.signal, priority: 'low' })
        if (!res.ok || !res.headers.get('Content-Type')?.startsWith('video')) throw new Error('no film')
        const total = Number(res.headers.get('Content-Length')) || 1
        const reader = res.body.getReader()
        const chunks = []
        let got = 0
        for (;;) {
          const { done, value } = await reader.read()
          if (done) break
          clearTimeout(watchdog)
          watchdog = setTimeout(() => abort.abort('stall'), 20000)
          chunks.push(value)
          got += value.length
          setProgress(Math.min(1, Math.round((got / total) * 20) / 20))
        }
        url = URL.createObjectURL(new Blob(chunks, { type: 'video/mp4' }))
        vid.addEventListener('canplay', () => { setReady(true); seek(read()) }, { once: true })
        vid.src = url
        vid.load()
      } catch (err) {
        if (err.name !== 'AbortError' || abort.signal.reason === 'stall') setFailed(true)
      } finally {
        clearTimeout(watchdog)
      }
    })()

    return () => {
      abort.abort('unmount')
      if (raf !== null) cancelAnimationFrame(raf)
      io.disconnect()
      window.removeEventListener('scroll', wake)
      window.removeEventListener('resize', wake)
      vid.removeEventListener('seeked', onSeeked)
      vid.removeEventListener('error', onError)
      if (url) URL.revokeObjectURL(url)
    }
  }, [])

  return (
    <section ref={root} className="film on-dark" aria-label="Introduction film">
      <div className={`film-stage ${ready ? 'video-ready' : ''}`}>
        <img src={POSTER} alt="" className="film-media" />
        <video ref={video} className="film-media" muted playsInline preload="none" aria-hidden="true" tabIndex={-1} />
        <div className="film-scrim" />
        <Suspense fallback={null}>
          <HeroDepth progress={progressRef} active={active} />
        </Suspense>
        {BANDS.map((b, i) => (
          <div key={b.title} className={`band ${b.fx ?? ''}`}>
            <div className="wrap">
              {(() => {
                const H = i === 0 ? 'h1' : 'h2'
                return (
                  <H className="max-w-[11ch] font-display text-[clamp(3rem,6.6vw,6.5rem)] font-semibold leading-[1.02] tracking-tight" aria-label={b.title}>
                    {b.title.split(' ').map((w, n) => (
                      <span key={n} aria-hidden="true"><span className="w" style={{ '--th': n * 0.13 }}>{w}</span> </span>
                    ))}
                  </H>
                )
              })()}
              <p className="after mt-5 max-w-[34ch] text-xl text-paper">{b.sub}</p>
              {b.cta && <Cta />}
            </div>
          </div>
        ))}
        <div className="wrap pointer-events-none absolute inset-x-0 bottom-6 flex items-center justify-between">
          <p className="label flex items-center gap-3 text-paper/80">
            <span className="breathe inline-block h-2 w-2 rounded-full bg-teal" />
            {failed ? 'Scroll to read on' : ready ? 'Scroll to follow the heart' : `Loading film ${Math.round(progress * 100)}%`}
          </p>
          <a href="#cover" className="pointer-events-auto label py-3 text-paper/80 hover:text-teal">Skip the film</a>
        </div>
      </div>
    </section>
  )
}

export default function Film() {
  const reduced = useMedia('(prefers-reduced-motion: reduce)')
  const phone = useMedia('(max-width: 720px)')
  const tabletPortrait = useMedia('(orientation: portrait) and (max-width: 1024px)')
  const touchPortrait = useMedia('(orientation: portrait) and (pointer: coarse)')
  const phoneSideways = useMedia('(orientation: landscape) and (pointer: coarse) and (max-height: 560px)')
  return reduced || phone || tabletPortrait || touchPortrait || phoneSideways ? <Still /> : <Scrub />
}
