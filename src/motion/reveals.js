/* The scroll reveals, opted in only once JS runs and motion is wanted:
   headings unmask, pictures are scrubbed. */
import { scrub } from '@/motion/scrub'
import { MASK, WIPE } from '@/motion/selectors'

export function reveals() {
  const opt = (sel, cls) => [...document.querySelectorAll(sel)].map((el) => { el.classList.add(cls); return el })
  const masks = opt(MASK, 'mk')
  // a page's first section (its cover) is on screen the moment the page
  // opens, so its pictures are simply there: only what you scroll to reveals
  const wipes = [...document.querySelectorAll(WIPE)].filter((el) => !el.closest('[data-cover]'))
  wipes.forEach((el) => el.classList.add('wp'))
  const stopScrub = scrub(wipes)
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return
    const el = e.target
    io.unobserve(el)
    el.classList.add('in')
    /* once a heading has landed its clip is dropped, so nothing (a
       descender) can ever be cut later */
    if (el.classList.contains('mk')) setTimeout(() => el.classList.add('done'), 1800)
  }), { rootMargin: '0px 0px -10% 0px' })
  masks.forEach((el) => io.observe(el))
  /* last resort: nothing is ever left hidden */
  const t = setTimeout(() => masks.forEach((el) => el.classList.add('in', 'done')), 6000)
  return () => { clearTimeout(t); io.disconnect(); stopScrub() }
}
