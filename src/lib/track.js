import { supabase } from '@/lib/supabase'

// one anonymous page view; silently does nothing if the visitor opted out or the table is missing
export function track(path) {
  if (!supabase || navigator.doNotTrack === '1' || navigator.globalPrivacyControl) return
  let visitor
  try {
    visitor = localStorage.getItem('pa-visitor') || crypto.randomUUID()
    localStorage.setItem('pa-visitor', visitor)
  } catch { return }
  // order pages carry the customer's private receipt key, which must not be logged
  const clean = path.startsWith('/order/') ? '/order' : path.slice(0, 200)
  supabase.from('events').insert({ visitor, path: clean }).then(() => {})
}
