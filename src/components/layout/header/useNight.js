import { useEffect, useState } from 'react'

/* Is it night behind the bar? Dark ground that simply scrolls past is
   marked `data-night` in the markup. Where the light itself moves (the
   rails) the code that paints it sets and removes the
   attribute as the edge of the light crosses the bar. Either way it counts
   only while that element is actually behind the bar. */
export function useNight(bar) {
  const [night, setNight] = useState(false)
  useEffect(() => {
    let raf = 0
    const read = () => {
      raf = 0
      const b = bar.current.getBoundingClientRect(), y = b.top + b.height / 2
      setNight([...document.querySelectorAll('[data-night]')].some((el) => {
        const r = el.getBoundingClientRect()
        return r.top <= y && r.bottom > y
      }))
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(read) }
    kick()
    const mo = new MutationObserver(kick)
    mo.observe(document.getElementById('root') || document.body, { subtree: true, childList: true, attributeFilter: ['data-night'] })
    window.addEventListener('scroll', kick, { passive: true })
    window.addEventListener('resize', kick)
    return () => {
      cancelAnimationFrame(raf); mo.disconnect()
      window.removeEventListener('scroll', kick); window.removeEventListener('resize', kick)
    }
  }, [bar])
  return night
}
