import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import Film from './Film'
import Lift from './Lift'
import { Words, Gallery } from './Motion'
import { tilt } from './tilt'
import { Heading, Ribbon, StoryCard } from './bits'
import SpotlightCard from '@/components/SpotlightCard'
import CountUp from '@/components/CountUp'
import ScrollReveal from '@/components/ScrollReveal'
import Magnet from '@/components/Magnet'
import { usePosts, formatDate, kicker } from '@/lib/content'
import { supabase } from '@/lib/supabase'
import { useSite } from '@/lib/motion'

gsap.registerPlugin(ScrollTrigger, useGSAP)

const useNews = () => usePosts().posts.filter((p) => !p.categories.includes('Neurodiversity'))
const FILTERS = ['All', 'Research', 'for Parents', 'for Autistic People', 'General Autism Info', 'Positive News']

const SKILLS = [
  ['Social and Emotional Skills', 181, '/img/skills/Social-Emotional-Skills.jpg'],
  ['Reading Comprehension', 188, '/img/skills/reading.jpg'],
  ['Conversation Skills', 108, '/img/skills/conversation.jpg'],
  ['Independence and Life Skills', 43, '/img/skills/life.jpg'],
  ['Communication and Language', 32, '/img/skills/Communication-Language.jpg'],
  ['Gross and Fine Motor Skills', null, '/img/skills/Gross-Fine-Motor-Skills.jpg'],
]

const FAQ = [
  ['My child was just diagnosed. Where do I start?', 'Start with understanding, not fixing. Read the general autism guides, watch how your child plays and what they enjoy, and write it down. Your child is still the same child.'],
  ['Can I help if I cannot pay for therapy?', 'Yes. Our director built activities at home for her own son. The materials here are made so you can work with your child, or ask someone to do it with them.'],
  ['Do these ideas work for every autistic person?', 'No two people are the same. We believe every autistic person, whatever the severity, has a high potential for development. Some will go very far, others less.'],
  ['Is this medical advice?', 'No. Our articles share information and research. Talk with a qualified professional before making health decisions.'],
]

function Cover() {
  const [lead, ...rest] = useNews()
  if (!lead) return null
  return (
    <section id="cover" className="relative z-[2] py-24 md:py-32">
      <div className="wrap">
        <Heading kicker="The cover story" title="This week, in focus" />
        <div className="mt-12 grid gap-10 lg:grid-cols-[1.65fr_1fr]">
          <Link to={`/story/${lead.slug}`} data-reveal className="on-dark group relative block min-h-[460px] overflow-hidden rounded-3xl lg:min-h-[640px]">
            <img data-parallax src={lead.image} alt="" className="absolute -top-[8%] left-0 !h-[116%] inset-x-0 h-full w-full object-cover transition-transform duration-[1200ms] ease-soft group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-night via-night/70 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6 md:p-10">
              <p className="label text-warm">{kicker(lead)} · {lead.minutes} min read</p>
              <h3 className="mt-3 max-w-[22ch] font-display text-[clamp(2rem,3.6vw,3.4rem)] font-semibold leading-[1.08]">{lead.title}</h3>
              <p className="mt-4 text-fg/80">{formatDate(lead.date)}</p>
            </div>
          </Link>
          <div>
            <h3 className="label text-accent">Trending now</h3>
            <ol className="mt-4">
              {rest.slice(0, 4).map((p, i) => (
                <li key={p.id} data-reveal className="border-t border-fg/12">
                  <Link to={`/story/${p.slug}`} className="group grid grid-cols-[3rem_1fr_96px] items-center gap-4 py-6">
                    <span className="font-display text-3xl italic text-coral">{i + 1}</span>
                    <span>
                      <span className="block font-display text-lg leading-snug transition-colors group-hover:text-accent">{p.title}</span>
                      <span className="mt-2 block text-sm text-fg/60">{formatDate(p.date)}</span>
                    </span>
                    <img src={p.image} alt="" loading="lazy" className="aspect-square w-24 rounded-2xl object-cover" />
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  )
}

function Ticker() {
  const items = useNews().slice(0, 8)
  return (
    <div className="on-dark relative z-[2] overflow-hidden border-y border-fg/10 bg-deep py-4">
      <div className="marquee flex w-max">
        {[0, 1].map((n) => (
          <ul key={n} aria-hidden={n === 1} className="flex shrink-0">
            {items.map((p) => (
              <li key={p.id} className="flex items-center whitespace-nowrap">
                <Link tabIndex={n === 1 ? -1 : 0} to={`/story/${p.slug}`} className="px-6 font-display text-lg italic hover:text-amber">{p.title}</Link>
                <span aria-hidden="true" className="text-pink">♥</span>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  )
}

function Letter() {
  const { still } = useSite()
  const quote = 'Become the source of inspiration for your children, teach them to fight for themselves.'
  return (
    <section id="letter" className="relative z-[2] overflow-hidden bg-surface py-24 md:py-36">
      <div className="wrap grid items-center gap-14 lg:grid-cols-[1fr_1.15fr]">
        <figure data-wipe className="relative">
          <img src="/img/gen/window.jpg" alt="A child wearing headphones looks out of a sunlit window" loading="lazy" className="aspect-[4/5] w-full rounded-[2rem] object-cover" />
          <img src="/img/brand/mark.png" alt="" className="float absolute -bottom-8 -right-4 w-28 rounded-full bg-paper p-3 shadow-xl md:w-36" />
        </figure>
        <div>
          <p className="label text-accent">From our director</p>
          <blockquote className="mt-6">
            {still ? (
              <p className="font-display text-[clamp(2rem,3.8vw,3.5rem)] leading-[1.15]">“{quote}”</p>
            ) : (
              <ScrollReveal containerClassName="!m-0" textClassName="!font-display !font-normal !text-[clamp(2rem,3.8vw,3.5rem)] !leading-[1.15]" baseRotation={0}>{`“${quote}”`}</ScrollReveal>
            )}
          </blockquote>
          <div data-reveal className="mt-8 max-w-[58ch] space-y-4 text-lg leading-relaxed">
            <p>I am Silvia, mother of a child diagnosed with severe autism. Specialists told me he would not speak and gave me limited hopes for his progress.</p>
            <p>For 12 years I have dedicated myself to helping my son overcome his weaknesses, find his skills and make them stronger. I learned that the first person who needed help was me.</p>
            <p><strong>Never give up.</strong> Together we can support our children to find their own happiness.</p>
            <p className="font-display text-2xl italic text-accent">Silvia Gonzalez, Director</p>
          </div>
        </div>
      </div>
    </section>
  )
}

function Latest() {
  const [filter, setFilter] = useState('All')
  const [count, setCount] = useState(6)
  const news = useNews()
  const list = filter === 'All' ? news.slice(5) : news.filter((p) => p.categories.includes(filter))
  return (
    <section id="latest" className="relative z-[2] py-24 md:py-32">
      <div className="wrap">
        <Heading kicker="The magazine" title="Stories worth your time" />
        <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Filter stories">
          {FILTERS.map((f) => (
            <button key={f} type="button" aria-pressed={filter === f} onClick={() => { setFilter(f); setCount(6) }}
              className={`btn !min-h-[44px] !px-5 border text-sm ${filter === f ? 'border-teal bg-teal text-night' : 'border-fg/20 hover:border-teal'}`}>
              {f.replace(/^for /, 'For ')}
            </button>
          ))}
        </div>
        <div className="mt-12 grid gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
          {list.slice(0, count).map((p) => <StoryCard key={p.id} post={p} />)}
        </div>
        {count < list.length && (
          <div className="mt-14 text-center">
            <button type="button" onClick={() => setCount(count + 6)} className="btn border border-teal text-accent hover:bg-teal hover:text-night">More stories</button>
          </div>
        )}
      </div>
    </section>
  )
}

function Skills() {
  const { theme } = useSite()
  return (
    <section id="skills" className="relative z-[2] bg-surface py-24 md:py-32">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <Heading kicker="Resources" title="Small skills. Big days." />
          <dl className="flex gap-10">
            {[[181, 'social skill resources'], [188, 'reading resources'], [108, 'conversation resources']].map(([n, t]) => (
              <div key={t}>
                <dd className="font-display text-5xl text-warm"><CountUp to={n} /></dd>
                <dt className="mt-1 max-w-[14ch] text-sm text-fg/70">{t}</dt>
              </div>
            ))}
          </dl>
        </div>
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {SKILLS.map(([name, n, img]) => (
            <a key={name} href="https://positiveautism.org/resources/" data-reveal className="group block">
              <div className="tilt h-full" {...tilt}>
              <SpotlightCard className="!h-full !overflow-hidden !rounded-3xl !p-0" spotlightColor="#2fbdc7" theme={theme} style={{ background: 'var(--bg)' }}>
                <img src={img} alt="" loading="lazy" className="aspect-[3/2] w-full object-cover" />
                <div className="p-6">
                  <h3 className="font-display text-2xl group-hover:text-accent">{name}</h3>
                  <p className="mt-2 text-fg/65">{n ? `${n} resources in the library` : 'Activities in the library'}</p>
                </div>
              </SpotlightCard>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}

function Neuro() {
  const neuro = usePosts().posts.filter((p) => p.categories.includes('Neurodiversity'))
  const [all, setAll] = useState(false)
  return (
    <section id="neurodiversity" className="relative z-[2] py-24 md:py-32">
      <div className="wrap grid gap-14 lg:grid-cols-[1fr_1.2fr]">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <Heading kicker="Neurodiversity" title="Many kinds of minds" />
          <p className="mt-5 max-w-[44ch] text-lg text-fg/75">Plain guides to conditions that often travel alongside autism, so you know what you are looking at.</p>
          <img data-wipe src="/img/gen/calm-room.jpg" alt="A quiet reading corner with soft teal and amber light" loading="lazy" className="mt-8 aspect-[4/3] w-full rounded-3xl object-cover" />
        </div>
        <div>
          <ul>
            {neuro.slice(0, all ? neuro.length : 10).map((p) => (
              <li key={p.id} className="border-b border-fg/12">
                <Link to={`/story/${p.slug}`} className="group flex items-center justify-between gap-6 py-5">
                  <span className="font-display text-[clamp(1.4rem,2.4vw,2.1rem)] transition-[color,transform] duration-500 ease-soft group-hover:translate-x-3 group-hover:text-accent">{p.title}</span>
                  <img src={p.image} alt="" loading="lazy" className="h-14 w-20 shrink-0 rounded-xl object-cover opacity-70 transition-opacity group-hover:opacity-100" />
                </Link>
              </li>
            ))}
          </ul>
          <button type="button" onClick={() => setAll(!all)} className="btn mt-8 border border-teal text-accent hover:bg-teal hover:text-night">
            {all ? 'Show fewer' : `Show all ${neuro.length}`}
          </button>
        </div>
      </div>
    </section>
  )
}

function Accepted() {
  const [play, setPlay] = useState(false)
  return (
    <section className="on-dark relative z-[2] min-h-[70vh] overflow-hidden">
      <img src="/img/gen/walk.jpg" alt="" loading="lazy" className="drift-slow absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-r from-night via-night/75 to-night/20" />
      <div className="wrap relative grid min-h-[70vh] items-center gap-12 py-24 lg:grid-cols-2">
        <div>
          <Heading kicker="An awareness film" title="Accepted as I am" />
          <p className="mt-5 max-w-[46ch] text-lg text-fg/85">A short film to build acceptance, inclusion and understanding among people who are not autistic. Watch it, talk about it, share it.</p>
        </div>
        <div data-reveal className="aspect-video overflow-hidden rounded-3xl border border-fg/15 bg-night">
          {play ? (
            <iframe className="h-full w-full" src="https://www.youtube-nocookie.com/embed/uwMm0RRo6x4?autoplay=1" title="Accepted As I Am, an autism awareness video" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
          ) : (
            <button type="button" onClick={() => setPlay(true)} className="group relative h-full w-full" aria-label="Play Accepted As I Am">
              <img src="/img/site/accepted.jpg" alt="" loading="lazy" className="h-full w-full object-cover" />
              <span className="absolute left-1/2 top-1/2 flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-coral text-2xl text-night transition-transform group-hover:scale-110">▶</span>
            </button>
          )}
        </div>
      </div>
    </section>
  )
}

function Questions() {
  return (
    <section id="questions" className="relative z-[2] py-24 md:py-32">
      <div className="wrap max-w-[1000px]">
        <Heading kicker="Questions" title="What families ask us" />
        <div className="mt-10">
          {FAQ.map(([q, a]) => (
            <details key={q} data-reveal className="group border-b border-fg/15">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 font-display text-2xl">
                {q}
                <span aria-hidden="true" className="text-accent transition-transform duration-500 group-open:rotate-45">+</span>
              </summary>
              <p className="max-w-[65ch] pb-7 text-lg text-fg/80">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

function Newsletter() {
  const [status, setStatus] = useState('')
  const submit = async (e) => {
    e.preventDefault()
    const form = e.currentTarget
    const f = new FormData(form)
    const row = { name: f.get('name').trim(), email: f.get('email').trim().toLowerCase() }
    setStatus('saving')
    if (supabase) {
      const { error } = await supabase.from('subscribers').insert(row)
      // 23505: this email is already on the list
      if (!error || error.code === '23505') {
        form.reset()
        return setStatus('done')
      }
    }
    window.location.href = `mailto:hello@positiveautism.org?subject=${encodeURIComponent('Subscribe me to Positive Autism news')}&body=${encodeURIComponent(`Name: ${row.name}\nEmail: ${row.email}`)}`
    setStatus('email')
  }
  const field = 'min-h-[52px] w-full rounded-full border-2 border-night/25 bg-paper px-6 text-ink placeholder:text-ink/55'
  return (
    <section id="newsletter" className="relative z-[2] bg-teal py-24 text-night md:py-32">
      <div className="wrap grid items-center gap-12 lg:grid-cols-2">
        <div>
          <p className="label">Stay connected</p>
          <h2 className="h-section mt-4">The latest on what is moving in the world of autism.</h2>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <label className="block"><span className="sr-only">Your name</span><input required name="name" autoComplete="name" placeholder="Your name" className={field} /></label>
          <label className="block"><span className="sr-only">Your email</span><input required type="email" name="email" autoComplete="email" placeholder="Your email" className={field} /></label>
          <Magnet padding={50} magnetStrength={5}>
            <button type="submit" disabled={status === 'saving'} className="btn shine bg-night text-paper hover:bg-deep">Subscribe</button>
          </Magnet>
          <p role="status" className="font-bold">
            {status === 'done' ? 'Thank you. You are on the list.'
              : status === 'email' ? 'Your email app should be open. Press send there to finish.'
              : 'We keep your name and email only to send you Positive Autism news.'}
          </p>
        </form>
      </div>
    </section>
  )
}

export default function Home() {
  const root = useRef(null)
  const { still } = useSite()

  useGSAP(() => {
    if (still) return
    gsap.utils.toArray('[data-wipe]').forEach((el) => {
      gsap.fromTo(el, { clipPath: 'inset(18% 12% 18% 12% round 48px)', scale: 1.06 }, {
        clipPath: 'inset(0% 0% 0% 0% round 0px)', scale: 1, ease: 'none',
        scrollTrigger: { trigger: el, start: 'top 95%', end: 'top 35%', scrub: 0.5 },
      })
    })
    gsap.utils.toArray('[data-parallax]').forEach((el) => {
      gsap.fromTo(el, { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } })
    })
    gsap.set('[data-reveal]', { opacity: 0, y: 48 })
    ScrollTrigger.batch('[data-reveal]', {
      start: 'top 90%',
      once: true,
      onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 1, ease: 'power3.out', stagger: 0.09 }),
    })
  }, { scope: root, dependencies: [still], revertOnUpdate: true })

  return (
    <div ref={root}>
      <Film />
      <Ticker />
      <Cover />
      <Ribbon />
      <Words />
      <Letter />
      <Latest />
      <Gallery />
      <Lift />
      <Skills />
      <Neuro />
      <Accepted />
      <Questions />
      <Newsletter />
    </div>
  )
}
