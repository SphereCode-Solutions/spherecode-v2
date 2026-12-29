import { sstep } from '@/lib/math'

/* The scroll reveals. Elements are opted in (given their hidden state) only
   here, once JS runs and motion is wanted. Headings and the deck play once;
   images are scrubbed by the scroll (see scrub()), so they close again when
   you scroll back up past them. */
/* Each image's reveal follows its place on screen: closed while its top
   edge is at the bottom of the viewport, open once it has come 45% of the
   way up. In a sideways rail the card's left edge counts the same way, so
   cards open as they slide in from the right. Only images near the screen
   are measured each frame. */
export function scrub(els) {
  if (!els.length) return () => {}
  /* watched by their frame, not themselves: Chrome counts a clipped element
     as off screen, so a closed image would never be seen to open */
  const BOX = 'figure, .sw-shot, .hs-face, .wkr, .ab-photo, .pm-cover'
  const items = els.map((el) => {
    /* the blade: a band of indigo to lilac that leads the edge across the
       picture. It is laid exactly over the image (same box, same zoom and
       tilt), so it stays on the edge whatever the frame looks like. */
    const blade = document.createElement('i')
    blade.className = 'rv-blade'
    blade.setAttribute('aria-hidden', 'true')
    const host = el.parentElement
    if (host && getComputedStyle(host).position === 'static') host.style.position = 'relative'
    el.after(blade)
    return { el, blade, box: el.closest(BOX) || host || el, rail: el.closest('.hs'), cur: 0, want: 0 }
  })
  const place = (it) => {
    const b = it.blade.style
    b.left = it.el.offsetLeft + 'px'; b.top = it.el.offsetTop + 'px'
    b.width = it.el.offsetWidth + 'px'; b.height = it.el.offsetHeight + 'px'
  }
  items.forEach(place)
  const sizes = new ResizeObserver(() => items.forEach(place))
  items.forEach((it) => sizes.observe(it.el))
  const byBox = new Map(items.map((it) => [it.box, it]))
  const near = new Set()
  const io = new IntersectionObserver((es) => {
    es.forEach((e) => { const it = byBox.get(e.target); if (e.isIntersecting) near.add(it); else near.delete(it) })
    kick()
  }, { rootMargin: '25% 30% 25% 30%' })
  let raf = 0, last = 0
  const set = (it, v) => { const t = v.toFixed(4); it.el.style.setProperty('--rv', t); it.blade.style.setProperty('--rv', t) }
  const tick = (now) => {
    raf = 0
    const dt = Math.min(48, last ? now - last : 16); last = now
    const vh = window.innerHeight, vw = window.innerWidth
    // the drawn reveal trails the scroll by about half a second, so it is
    // always seen to sweep, however fast the wheel
    const k = 1 - Math.exp(-dt / 240)
    let moving = false
    // read every box first, then write, so the browser lays the page out
    // once a frame rather than once per picture
    const live = [...near]
    live.forEach((it) => {
      const r = it.box.getBoundingClientRect()
      const pinned = it.rail && it.rail.classList.contains('is-pin')
      // how much of the frame is on screen (of as much of it as could be)
      const seen = (Math.min(r.bottom, vh) - Math.max(r.top, 0)) / Math.max(1, Math.min(r.height, vh))
      let y
      if (pinned) {
        // a pinned rail's cards open only once the rail has locked in
        // place: over the first half screen of the rail's hold (HScroll.jsx),
        // so the first card is open and still for a moment before the row
        // starts to travel
        y = -it.rail.getBoundingClientRect().top / (vh * 0.5)
      } else {
        // anything else opens once it is well in view: from when its top
        // edge is 82% of the way down the screen to when it is at 32%, or
        // as soon as most of it is on screen, so a picture near the end of
        // a page, which can never scroll that high, still opens fully
        y = Math.max((vh * 0.82 - r.top) / (vh * 0.5), (seen - 0.3) / 0.45)
      }
      // sideways, a card opens as it slides in: from its left edge passing
      // 80% of the screen's width to 30%, so the cards open one after
      // another, the first one first. The row stops when its last card
      // arrives, which may be short of that, so as the rail nears its end
      // every card still on screen finishes opening.
      // (only in a rail: a picture that simply sits on the right of a page
      // is not sliding in)
      let x = it.rail ? (vw * 0.8 - r.left) / (vw * 0.5) : 1
      if (pinned) {
        const p = parseFloat(it.rail.style.getPropertyValue('--hs-p')) || 0
        if (r.left < vw * 0.92) x = Math.max(x, (p - 0.7) / 0.25)
      } else if (r.left < vw * 0.9 && r.right > 0) {
        // a swipeable row: a card fully in the row's view is fully open
        const v = it.box.closest('.hs-view')
        const vr = v ? v.getBoundingClientRect() : null
        if (vr && r.right <= vr.right + 2) x = Math.max(x, 1)
      }
      it.want = sstep(0, 1, Math.min(y, x))
    })
    live.forEach((it) => {
      const was = it.cur
      it.cur += (it.want - it.cur) * k
      if (Math.abs(it.want - it.cur) < 0.002) it.cur = it.want; else moving = true
      if (it.cur !== was || !it.drawn) { set(it, it.cur); it.drawn = true }
    })
    if (moving) kick(); else last = 0
  }
  function kick() { if (!raf) raf = requestAnimationFrame(tick) }
  items.forEach((it) => { set(it, 0); io.observe(it.box) })
  /* capture: a swipe inside a sideways rail scrolls the rail, not the page */
  window.addEventListener('scroll', kick, { passive: true, capture: true })
  window.addEventListener('resize', kick)
  return () => {
    io.disconnect(); sizes.disconnect()
    window.removeEventListener('scroll', kick, { capture: true })
    window.removeEventListener('resize', kick)
    if (raf) cancelAnimationFrame(raf)
    items.forEach((it) => it.blade.remove())
  }
}
