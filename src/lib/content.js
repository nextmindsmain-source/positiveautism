import posts from '@/data/index.json'

export { posts }
export const formatDate = (d) =>
  new Date(d + 'T12:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
export const bySlug = (slug) => posts.find((p) => p.slug === slug)
export const inCategory = (name) => posts.filter((p) => p.categories.includes(name))
export const kicker = (p) =>
  p.categories.find((c) => !['Main', 'Featured', 'Autism Info'].includes(c)) ?? 'Autism Info'
