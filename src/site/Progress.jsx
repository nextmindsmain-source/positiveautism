import { useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger, useGSAP)

export default function Progress() {
  const ref = useRef(null)
  useGSAP(() => {
    gsap.to(ref.current, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } })
  })
  return <div ref={ref} aria-hidden="true" className="progress fixed inset-x-0 top-0 z-[55] h-1 bg-gradient-to-r from-teal via-amber to-coral" />
}
