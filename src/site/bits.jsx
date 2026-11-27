import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import SplitText from '@/components/SplitText'
import { formatDate, kicker } from '@/lib/content'
import { useSite } from '@/lib/motion'
import { tilt } from './tilt'

gsap.registerPlugin(ScrollTrigger, useGSAP)

export function Heading({ kicker: k, title }) {
  const { still } = useSite()
  return (
    <div>
      <p className="label text-accent">{k}</p>
      {still ? (
        <h2 className="h-section mt-4">{title}</h2>
      ) : (
        <SplitText tag="h2" text={title} splitType="words" textAlign="left" delay={70} className="h-section mt-4" />
      )}
    </div>
  )
}

export function Ribbon() {
  const ref = useRef(null)
  const { still } = useSite()
  useGSAP(() => {
    if (still) return
    gsap.to(ref.current.querySelectorAll('path'), {
      strokeDashoffset: 0,
      ease: 'none',
      scrollTrigger: { trigger: ref.current, start: 'top 90%', end: 'bottom 45%', scrub: true },
    })
  }, { dependencies: [still], revertOnUpdate: true })
  return (
    <svg ref={ref} aria-hidden="true" viewBox="0 0 1440 140" preserveAspectRatio="none" className="ribbon relative z-[2] block h-28 w-full">
      <path pathLength="1" d="M0 90 C 220 10, 420 150, 700 80 S 1160 0, 1440 66" fill="none" stroke="#f47236" strokeWidth="3" />
      <path pathLength="1" d="M0 108 C 260 40, 460 160, 740 96 S 1180 24, 1440 84" fill="none" stroke="#f9b058" strokeWidth="2" />
    </svg>
  )
}

export function StoryCard({ post }) {
  return (
    <article className="tilt" {...tilt}>
      <Link to={`/story/${post.slug}`} className="group block">
        <div className="shine aspect-[4/3] overflow-hidden rounded-3xl bg-surface">
          {post.image && <img src={post.image} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-[900ms] ease-soft group-hover:scale-105" />}
        </div>
        <p className="label mt-5 text-warm">{kicker(post)} · {post.minutes} min</p>
        <h3 className="mt-2 font-display text-2xl leading-snug transition-colors group-hover:text-accent">{post.title}</h3>
        <p className="mt-3 line-clamp-2 text-fg/70">{post.excerpt}</p>
        <p className="mt-3 text-sm text-fg/55">{formatDate(post.date)}</p>
      </Link>
    </article>
  )
}
