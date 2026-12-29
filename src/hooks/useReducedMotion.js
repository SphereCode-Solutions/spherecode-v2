import { useEffect, useState } from 'react'

/* Whether the visitor has asked for reduced motion. Starts true (still) and
   is read once mounted, so the first render is the still picture and nothing
   moves before the preference is known. */
export default function useReducedMotion() {
  const [still, setStill] = useState(true)
  useEffect(() => { setStill(window.matchMedia('(prefers-reduced-motion:reduce)').matches) }, [])
  return still
}
