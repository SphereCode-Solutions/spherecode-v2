/* =====================================================================
   Brand motion: the sphere, the spotlight, the parallax.

   The emblem is a ring, a torus standing upright through it, an orbit
   threaded through both, a four-point star and a bead riding the orbit.
   <Sphere> builds that same object at the size of a room, in CSS 3D, and
   sets it turning: the torus spins on its vertical axis, the orbit tilts
   back into perspective and carries the bead round, the ring breathes.
   It is the site's signature and it is drawn in the logo's own colours.

   One pointer listener drives everything that follows the cursor:
     --px / --py on <html>   -1..1 across the viewport, read by the sphere's
                             layers at different depths (parallax)
     --mx / --my on a card   the pointer inside a card, read by its spotlight

   Everything here follows the site's animation rule: the CSS default is a
   still, finished picture. html.fx is added only once JS knows motion is
   wanted and there is a fine pointer, and every moving rule hangs off it.
   ===================================================================== */
import { useEffect } from 'react'
import { pauseOff } from '@/motion/pauseOff'
import { reveals } from '@/motion/reveals'
import { SPOT } from '@/motion/selectors'
import { smoothWheel } from '@/motion/smoothWheel'
import { toHash } from '@/motion/toHash'
import { holdMs, openCover, pageWipe } from '@/motion/cover'

export function useFx() {
  useEffect(() => {
    const offs0 = []
    const root = document.documentElement
    const still = window.matchMedia('(prefers-reduced-motion:reduce)')
    const fine = window.matchMedia('(pointer:fine)')
    if (window.location.hash) {
      requestAnimationFrame(toHash)
      const t = setTimeout(toHash, 700)
      const settle = () => toHash()
      window.addEventListener('load', settle, { once: true })
      offs0.push(() => { clearTimeout(t); window.removeEventListener('load', settle) })
    }
    const set = () => root.classList.toggle('fx', !still.matches)
    set()
    still.addEventListener('change', set)
    const offs = offs0

    /* the page transition (index.html, cover.js) opens once the page has drawn,
       and only then does the page start moving */
    const start = () => {
      // the loader has lifted and the layout has settled: land on the linked
      // section before the smooth scroll takes its starting point
      if (window.location.hash && window.scrollY < 4) toHash()
      if (still.matches) return
      offs.push(reveals())
      offs.push(pauseOff())
      offs.push(pageWipe())
      // eased wheel scrolling is for Mac trackpads and mice; elsewhere (Windows
      // laptops) the browser already smooths the wheel, and taking it over
      // moves every scroll onto the main thread, where a slow frame stutters
      if (fine.matches && !root.classList.contains('lite')) offs.push(smoothWheel())
    }
    if (root.classList.contains('ld')) {
      // open as soon as the page has painted once; the page's own entrances
      // start with it, so they are set before anything is uncovered
      // (held a moment after arrival, so the emblem reads rather than flickers)
      const wait = Math.max(0, holdMs() - performance.now())
      requestAnimationFrame(() => setTimeout(() => { start(); openCover() }, wait))
    } else start()

    let raf = 0, ev = null
    const frame = () => {
      raf = 0
      if (!ev) return
      root.style.setProperty('--px', ((ev.clientX / window.innerWidth) * 2 - 1).toFixed(3))
      root.style.setProperty('--py', ((ev.clientY / window.innerHeight) * 2 - 1).toFixed(3))
      const card = ev.target instanceof Element ? ev.target.closest(SPOT) : null
      if (card) {
        const r = card.getBoundingClientRect()
        card.style.setProperty('--mx', (ev.clientX - r.left).toFixed(0) + 'px')
        card.style.setProperty('--my', (ev.clientY - r.top).toFixed(0) + 'px')
      }
    }
    const move = (e) => { if (!fine.matches) return; ev = e; if (!raf) raf = requestAnimationFrame(frame) }
    window.addEventListener('pointermove', move, { passive: true })
    return () => {
      still.removeEventListener('change', set)
      window.removeEventListener('pointermove', move)
      if (raf) cancelAnimationFrame(raf)
      offs.forEach((f) => f && f())
    }
  }, [])
}
