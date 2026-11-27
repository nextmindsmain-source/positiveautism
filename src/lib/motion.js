import { createContext, useContext, useEffect, useState } from 'react'

export const SiteContext = createContext({ still: false, theme: 'dark', toggle: () => {} })
export const useSite = () => useContext(SiteContext)

export function useMedia(query) {
  const [match, setMatch] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const m = window.matchMedia(query)
    const on = () => setMatch(m.matches)
    on()
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [query])
  return match
}
