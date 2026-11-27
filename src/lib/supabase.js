import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

// null when no keys are set: the public site then runs on its built-in articles
export const supabase = url && key ? createClient(url, key) : null
