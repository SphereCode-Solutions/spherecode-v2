/* Smooth wheel scrolling, the way Lenis does it: the wheel moves a target
   and the page eases toward it. It drives the window's own scroll, so
   sticky sections, the rails and every scroll listener keep working, and it
   stands aside for keyboard, scrollbar, touch, pinch, sideways swipes and
   anything that scrolls on its own. */
export function smoothWheel() {
  let cur = window.scrollY, target = cur, raf = 0
  const max = () => document.documentElement.scrollHeight - window.innerHeight
  const step = () => {
    cur += (target - cur) * 0.12
    if (Math.abs(target - cur) < 0.6) cur = target
    window.scrollTo({ top: cur, behavior: 'instant' })
    raf = cur !== target ? requestAnimationFrame(step) : 0
  }
  const inner = (el, dy) => {
    for (let n = el; n && n !== document.body; n = n.parentElement) {
      const o = getComputedStyle(n).overflowY
      if ((o === 'auto' || o === 'scroll') && n.scrollHeight > n.clientHeight + 1) {
        if (dy > 0 ? n.scrollTop + n.clientHeight < n.scrollHeight - 1 : n.scrollTop > 0) return true
      }
    }
    return false
  }
  const wheel = (e) => {
    if (e.ctrlKey || e.defaultPrevented || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return
    const el = e.target instanceof Element ? e.target : null
    if (el && (el.closest('textarea, select, [data-native-scroll]') || inner(el, e.deltaY))) return
    e.preventDefault()
    const d = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * window.innerHeight : e.deltaY
    if (!raf) cur = target = window.scrollY
    target = Math.max(0, Math.min(max(), target + d))
    if (!raf) raf = requestAnimationFrame(step)
  }
  /* any scroll we did not ask for (keys, scrollbar, an anchor) wins */
  const keys = () => { if (raf) { cancelAnimationFrame(raf); raf = 0 } }
  window.addEventListener('wheel', wheel, { passive: false })
  window.addEventListener('keydown', keys)
  window.addEventListener('pointerdown', keys)
  return () => {
    window.removeEventListener('wheel', wheel)
    window.removeEventListener('keydown', keys)
    window.removeEventListener('pointerdown', keys)
    if (raf) cancelAnimationFrame(raf)
  }
}
