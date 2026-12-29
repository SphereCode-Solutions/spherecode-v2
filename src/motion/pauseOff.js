/* The looping motion (the sphere, the beams, the grain, the client strip,
   the footer glow) runs only while on screen or about to be. */
import { LOOPS } from '@/motion/selectors'

export function pauseOff() {
  const io = new IntersectionObserver((es) => {
    es.forEach((e) => e.target.classList.toggle('fx-off', !e.isIntersecting))
  }, { rootMargin: '20% 0px' })
  const els = document.querySelectorAll(LOOPS)
  els.forEach((el) => io.observe(el))
  return () => { io.disconnect(); els.forEach((el) => el.classList.remove('fx-off')) }
}
