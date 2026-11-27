import { useMemo, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { useNavigate } from 'react-router-dom'
import CircularGallery from '@/components/CircularGallery'
import { usePosts } from '@/lib/content'
import { useSite } from '@/lib/motion'
import { Heading } from './bits'

gsap.registerPlugin(ScrollTrigger, useGSAP)

const ROWS = [
  ['Understand', 'Belong', 'Grow', 'Play'],
  ['Connect', 'Learn', 'Shine', 'Together'],
]

/* giant words that slide against each other as you scroll */
export function Words() {
  const ref = useRef(null)
  const { still } = useSite()
  useGSAP(() => {
    if (still) return
    ref.current.querySelectorAll('[data-row]').forEach((row, i) => {
      gsap.fromTo(row, { xPercent: i ? -30 : 0 }, {
        xPercent: i ? 0 : -30, ease: 'none',
        scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'bottom top', scrub: 0.6 },
      })
    })
  }, { scope: ref, dependencies: [still], revertOnUpdate: true })
  return (
    <div ref={ref} aria-hidden="true" className="relative z-[2] overflow-hidden py-16 md:py-24">
      {ROWS.map((row, i) => (
        <div key={i} data-row className="flex w-max items-center gap-8 whitespace-nowrap font-display text-[clamp(4rem,11vw,10rem)] font-semibold leading-[1.15]">
          {[...row, ...row].map((w, n) => (
            <span key={n} className="flex items-center gap-8">
              <span className={n % 2 === i ? 'outline-word' : 'text-fg'}>{w}</span>
              <span className="text-[0.35em] text-coral">♥</span>
            </span>
          ))}
        </div>
      ))}
    </div>
  )
}

/* React Bits 3D gallery: drag, scroll sideways or use arrow keys */
export function Gallery() {
  const { theme, still } = useSite()
  const navigate = useNavigate()
  const { posts } = usePosts()
  const items = useMemo(() => {
    const news = posts.filter((p) => p.image && !p.categories.includes('Neurodiversity'))
    return news.slice(news.length > 12 ? 5 : 0).slice(0, 8).map((p) => ({ image: p.image, text: p.title, slug: p.slug }))
  }, [posts])
  const [active, setActive] = useState(0)
  return (
    <section className="relative z-[2] py-20">
      <div className="wrap">
        <Heading kicker="Browse in 3D" title="Spin through the stories" />
        <p className="mt-4 text-fg/70">Scroll or drag the pictures. Click one to read it.</p>
      </div>
      <div className="mx-auto mt-6 h-[520px] max-w-[1440px] cursor-grab active:cursor-grabbing">
        <CircularGallery key={theme} items={items} bend={3} borderRadius={0.08} textColor={theme === 'light' ? '#12353a' : '#fff5ea'}
          wheelLimit={3} intro={!still} openOnClick={false} showTitles={false} onActiveChange={setActive} onItemClick={(item) => item?.slug && navigate(`/story/${item.slug}`)} />
      </div>
      <p aria-live="polite" className="wrap mt-2 min-h-[4rem] text-center font-display text-2xl">{items[active]?.text}</p>
    </section>
  )
}
