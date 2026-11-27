import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

// wording the admin can change under "Pages and text"
export const DEFAULT_TEXT = {
  quote: 'Become the source of inspiration for your children, teach them to fight for themselves.',
  letter: 'I am Silvia, mother of a child diagnosed with severe autism. Specialists told me he would not speak and gave me limited hopes for his progress.\n\nFor 12 years I have dedicated myself to helping my son overcome his weaknesses, find his skills and make them stronger. I learned that the first person who needed help was me.\n\nNever give up. Together we can support our children to find their own happiness.',
  signature: 'Silvia Gonzalez, Director',
  newsletter: 'The latest on what is moving in the world of autism.',
  q1: 'My child was just diagnosed. Where do I start?',
  a1: 'Start with understanding, not fixing. Read the general autism guides, watch how your child plays and what they enjoy, and write it down. Your child is still the same child.',
  q2: 'Can I help if I cannot pay for therapy?',
  a2: 'Yes. Our director built activities at home for her own son. The materials here are made so you can work with your child, or ask someone to do it with them.',
  q3: 'Do these ideas work for every autistic person?',
  a3: 'No two people are the same. We believe every autistic person, whatever the severity, has a high potential for development. Some will go very far, others less.',
  q4: 'Is this medical advice?',
  a4: 'No. Our articles share information and research. Talk with a qualified professional before making health decisions.',
}

export function useSiteText() {
  const [text, setText] = useState(DEFAULT_TEXT)
  useEffect(() => {
    if (!supabase) return
    let on = true
    supabase.from('site_settings').select('value').eq('key', 'public_text').maybeSingle()
      .then(({ data }) => on && data && setText({ ...DEFAULT_TEXT, ...data.value }))
    return () => { on = false }
  }, [])
  return text
}
