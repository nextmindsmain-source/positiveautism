import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { posts, bySlug, formatDate, kicker } from '@/lib/content'
import { StoryCard } from './bits'

function Body({ blocks }) {
  const out = []
  let list = []
  const flush = () => {
    if (list.length) out.push(<ul key={`l${out.length}`}>{list.map((t, i) => <li key={i}>{t}</li>)}</ul>)
    list = []
  }
  blocks.forEach(([tag, text], i) => {
    if (tag === 'li') return list.push(text)
    flush()
    const Tag = tag
    out.push(<Tag key={i}>{text}</Tag>)
  })
  flush()
  return out
}

export default function Story() {
  const { slug } = useParams()
  const post = bySlug(slug)
  const [state, setState] = useState({ slug: null, blocks: null, error: false })

  useEffect(() => {
    let live = true
    if (!post) return
    document.title = `${post.title} | Positive Autism`
    fetch(`/data/story/${encodeURIComponent(post.slug)}.json`)
      .then((r) => { if (!r.ok) throw new Error(); return r.json() })
      .then((blocks) => live && setState({ slug, blocks, error: false }))
      .catch(() => live && setState({ slug, blocks: null, error: true }))
    return () => { live = false; document.title = 'Positive Autism | Lift them, together' }
  }, [slug, post])

  if (!post) {
    return (
      <div className="wrap relative z-[2] py-40 text-center">
        <h1 className="h-section">We could not find that story.</h1>
        <Link to="/#latest" className="btn mt-8 bg-coral text-night">See all stories</Link>
      </div>
    )
  }
  const related = posts.filter((p) => p.slug !== slug && p.categories.includes(kicker(post))).slice(0, 3)
  const ready = state.slug === slug

  return (
    <article className="relative z-[2]">
      <header className="on-dark relative flex min-h-[72vh] items-end overflow-hidden">
        {post.image && <img src={post.image} alt="" className="absolute inset-0 h-full w-full object-cover" />}
        <div className="absolute inset-0 bg-gradient-to-t from-night via-night/80 to-night/30" />
        <div className="wrap relative pb-12 pt-32">
          <p className="label text-warm">{kicker(post)} · {post.minutes} min read</p>
          <h1 className="mt-4 max-w-[24ch] font-display text-[clamp(2.2rem,5vw,4.6rem)] font-semibold leading-[1.06]">{post.title}</h1>
          <p className="mt-5 text-fg/80">{formatDate(post.date)}</p>
        </div>
      </header>
      <div className="bg-surface py-16">
        <div className="prose-story mx-auto max-w-[720px] px-5">
          {ready && state.blocks && <Body blocks={state.blocks} />}
          {ready && state.error && <p>This story did not load. <a className="underline" href={post.link}>Read it on positiveautism.org</a>.</p>}
          {!ready && <p role="status">Loading the story…</p>}
          <p className="mt-10 border-t border-fg/20 pt-6 text-base">
            This article is for information, not medical advice. <a className="underline" href={post.link} target="_blank" rel="noreferrer">See the original article</a> with its images and references.
          </p>
        </div>
      </div>
      {related.length > 0 && (
        <div className="wrap py-24">
          <h2 className="h-section">Read next</h2>
          <div className="mt-10 grid gap-8 md:grid-cols-3">{related.map((p) => <StoryCard key={p.id} post={p} />)}</div>
        </div>
      )}
    </article>
  )
}
