import { createContext, createElement, useContext, useEffect, useState } from 'react'
import builtIn from '@/data/index.json'
import { supabase } from '@/lib/supabase'

const FIELDS = 'id,slug,title,excerpt,image,categories,date,minutes'
const PostsContext = createContext({ posts: builtIn, fromDatabase: false, loaded: true })
export const usePosts = () => useContext(PostsContext)

// Built-in articles show at once; published stories from the database replace them
// as soon as there are any (after the admin imports or writes them).
export function PostsProvider({ children }) {
  const [state, setState] = useState({ posts: builtIn, fromDatabase: false, loaded: !supabase })
  useEffect(() => {
    if (!supabase) return
    let live = true
    supabase.from('stories').select(FIELDS).eq('published', true).order('date', { ascending: false }).limit(1000)
      .then(({ data, error }) => {
        if (!live) return
        if (!error && data.length) setState({ posts: data, fromDatabase: true, loaded: true })
        else setState((s) => ({ ...s, loaded: true }))
      })
    return () => { live = false }
  }, [])
  return createElement(PostsContext.Provider, { value: state }, children)
}

export const formatDate = (d) =>
  new Date(d + 'T12:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
export const kicker = (p) =>
  p.categories.find((c) => !['Main', 'Featured', 'Autism Info'].includes(c)) ?? 'Autism Info'
