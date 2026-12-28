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
import { useEffect, useRef } from 'react'

/* Cards that carry the cursor spotlight. One selector list rather than an
   attribute sprinkled through every page, so a new card type opts in here. */
const SPOT = [
  '.hs-card', '.hm-card', '.wkr', '.sw-panel', '.pm-card', '.va-grid li', '.ec-row',
  '.stk-row', '.pm-journey', '.cmp', '.ct-card', '.pf', '.faq-i', '.ec-layer', '.wall',
  '.pm-figure', '.lg-card',
].join(',')

/* Averlo's motion vocabulary, rebuilt here. One curve does almost all of it:
   cubic-bezier(.2,.8,.21,1), in --out in the stylesheet. */
const MASK = '.pm-h, .work-h, .pm-cta-h, .hs-h, .wk-h1, .pm-h1, .ec-sub, .pm-figure-t, .ft-motto'
/* pictures, and the drawn figures that stand in for one where there is no
   screenshot (a rail's first card is one), so every card reveals */
const WIPE = '.hs-face img, .hs-face .sw-fig, .pm-cover, .sw-shot img, main figure img, .wkr img, .ab-photo img'
const CODE = '.eyebrow, .hs-tag'
const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#%+*'

/* the label decodes: each character runs through random glyphs and lands,
   left to right. A screen reader is given the real text up front. */
function decode(el) {
  const t = el.firstChild && el.childNodes.length === 1 && el.firstChild.nodeType === 3 ? el.firstChild : null
  if (!t) return
  const final = t.data, n = final.length, t0 = performance.now(), dur = 520 + n * 14
  el.setAttribute('aria-label', final.trim())
  const tick = (now) => {
    const p = Math.min(1, (now - t0) / dur)
    let out = ''
    for (let i = 0; i < n; i++) {
      const c = final[i]
      out += c === ' ' || p * n * 1.15 > i + 2 ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0]
    }
    t.data = p < 1 ? out : final
    if (p < 1) requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
}

/* Smooth wheel scrolling, the way Lenis does it: the wheel moves a target
   and the page eases toward it. It drives the window's own scroll, so
   sticky sections, the rails and every scroll listener keep working, and it
   stands aside for keyboard, scrollbar, touch, pinch, sideways swipes and
   anything that scrolls on its own. */
function smoothWheel() {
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

/* The cue. The pointer stays the device's own; beside it, on a fine
   pointer, a small card says in one word what is under it (the section, or
   the card within it), tied to the pointer by a hairline. The card trails
   the pointer with a lag, so the line stretches and swings as you move and
   draws back when you stop; the word rolls over when it changes, and the
   card fades away over anything with no word, and over the header.
   Decorative: aria-hidden, no pointer events. */
const CUE_CARDS = [
  ['[data-cue]', null],
  ['.hd', ''],
  ['.hs-card--build', 'Software'], ['.hs-card--client', 'Account'], ['.hs-card--kind', 'Build'],
  ['.wkr', 'Client'], ['.deck', 'Work'],
  ['.sw-shot, .sw-win, .sw-phone, .sw-panel', 'Screenshot'],
  ['.pm-step, .ec-step', 'Step'], ['.pm-stat', 'Figure'], ['.pm-figure, .pm-fig, .pm-dial', 'Chart'],
  ['.pm-ledger', 'Ledger'], ['.ec-chain, .ec-esc', 'Escalation'], ['.hm-door', 'Industry'],
  ['details', 'Question'], ['form', 'Message'], ['.pm-note, .hs-note, .pm-notes', 'Note'],
  ['.hm-card, .pm-card', 'Detail'], ['.ab-photo', 'Office'],
]
const CUE_IDS = {
  hours: 'Hours', work: 'Accounts', build: 'Software', who: 'Industries', cost: 'Cost', handle: 'Scope',
  convos: 'Conversations', tools: 'Tools', stack: 'Tools', how: 'Process', ai: 'AI', assistants: 'Assistants',
  faq: 'Questions', worth: 'Value', hard: 'Example', practice: 'Practice', where: 'Offices', people: 'Team',
  send: 'Message', direct: 'Lines', next: 'Next', why: 'Reason', week: 'Week', need: 'Needs', end: 'Outcome',
  start: 'Start', problem: 'Problem', speed: 'Speed', changes: 'Changes', software: 'Software', get: 'Deliverables',
  journey: 'Journey', shipped: 'Shipped',
}
const CUE_SECTIONS = [
  ['.ft', 'Contact'], ['.pm-cta', 'Call'], ['.work-strip', 'Clients'], ['[data-cover], .pm-hero, .wk-head', 'Intro'],
  ['.wk-body', 'Stories'],
]
function cueFor(el) {
  let card = null
  for (let n = el; n && n !== document.body; n = n.parentElement) {
    if (n.dataset && n.dataset.cue) return n.dataset.cue
    if (!card) for (const [sel, w] of CUE_CARDS) if (sel !== '[data-cue]' && n.matches(sel)) { if (w === '') return ''; card = w; break }
    if (card) return card
    if (n.id && CUE_IDS[n.id]) return CUE_IDS[n.id]
    for (const [sel, w] of CUE_SECTIONS) if (n.matches(sel)) return w
  }
  return ''
}
function cursor() {
  const tag = document.createElement('div')
  tag.className = 'cue'
  tag.setAttribute('aria-hidden', 'true')
  tag.innerHTML = '<i class="cue-line"></i><span class="cue-card"><i class="cue-dot"></i><span class="cue-w"><b></b><b></b></span></span>'
  document.body.append(tag)
  const line = tag.querySelector('.cue-line'), card = tag.querySelector('.cue-card')
  const slots = tag.querySelectorAll('.cue-w b')
  let px = -100, py = -100, cx = -100, cy = -100, raf = 0, word = '', flip = 0, shown = false
  const OX = 26, OY = 30 // where the card rests, below and to the right
  const loop = () => {
    raf = 0
    cx += (px + OX - cx) * 0.14
    cy += (py + OY - cy) * 0.14
    card.style.transform = `translate3d(${cx.toFixed(1)}px,${cy.toFixed(1)}px,0)`
    const dx = cx - px, dy = cy - py
    line.style.transform = `translate3d(${px}px,${py}px,0) rotate(${Math.atan2(dy, dx)}rad)`
    line.style.width = Math.hypot(dx, dy).toFixed(1) + 'px'
    if (Math.abs(px + OX - cx) > 0.3 || Math.abs(py + OY - cy) > 0.3) raf = requestAnimationFrame(loop)
  }
  const say = (w) => {
    if (w === word) return
    word = w
    if (!w) { tag.classList.remove('on'); shown = false; return }
    // roll the new word in over the old one
    flip ^= 1
    slots[flip].textContent = w
    slots[flip].className = 'in'; slots[flip ^ 1].className = shown ? 'out' : ''
    card.style.setProperty('--w', Math.ceil(w.length * 7 + 2) + 'px')
    if (!shown) { cx = px + OX; cy = py + OY + 10 }
    tag.classList.add('on'); shown = true
  }
  const move = (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return
    px = e.clientX; py = e.clientY
    const t = e.target.closest ? e.target : null
    say(t && !t.closest('input, textarea, select, [contenteditable]') ? cueFor(t) : '')
    if (!raf) raf = requestAnimationFrame(loop)
  }
  const leave = () => say('')
  window.addEventListener('pointermove', move, { passive: true })
  document.documentElement.addEventListener('pointerleave', leave)
  window.addEventListener('blur', leave)
  return () => {
    window.removeEventListener('pointermove', move)
    document.documentElement.removeEventListener('pointerleave', leave)
    window.removeEventListener('blur', leave)
    if (raf) cancelAnimationFrame(raf)
    tag.remove()
  }
}

/* The scroll reveals. Elements are opted in (given their hidden state) only
   here, once JS runs and motion is wanted. Headings and the deck play once;
   images are scrubbed by the scroll (see scrub()), so they close again when
   you scroll back up past them. */
/* Each image's reveal follows its place on screen: closed while its top
   edge is at the bottom of the viewport, open once it has come 45% of the
   way up. In a sideways rail the card's left edge counts the same way, so
   cards open as they slide in from the right. Only images near the screen
   are measured each frame. */
function scrub(els) {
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
    near.forEach((it) => {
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
      it.cur += (it.want - it.cur) * k
      if (Math.abs(it.want - it.cur) < 0.002) it.cur = it.want; else moving = true
      set(it, it.cur)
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

function reveals() {
  const opt = (sel, cls) => [...document.querySelectorAll(sel)].map((el) => { el.classList.add(cls); return el })
  const masks = opt(MASK, 'mk')
  const stopScrub = scrub(opt(WIPE, 'wp'))
  const decks = opt('.deck', 'dk')
  const codes = [...document.querySelectorAll(CODE)]
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return
    const el = e.target
    io.unobserve(el)
    if (el.matches(CODE)) decode(el)
    else {
      el.classList.add('in')
      /* once a heading has landed its clip is dropped, so nothing (an
         italic overhang, a descender) can ever be cut later */
      if (el.classList.contains('mk')) setTimeout(() => el.classList.add('done'), 1800)
    }
  }), { rootMargin: '0px 0px -10% 0px' })
  ;[...masks, ...decks, ...codes].forEach((el) => io.observe(el))
  /* last resort: nothing is ever left hidden */
  const t = setTimeout(() => [...masks, ...decks].forEach((el) => el.classList.add('in', 'done')), 6000)
  return () => { clearTimeout(t); io.disconnect(); stopScrub() }
}

export function useFx() {
  useEffect(() => {
    const root = document.documentElement
    const still = window.matchMedia('(prefers-reduced-motion:reduce)')
    const fine = window.matchMedia('(pointer:fine)')
    const set = () => root.classList.toggle('fx', !still.matches)
    set()
    still.addEventListener('change', set)
    const offs = []

    /* the loader (set up in index.html) lifts once the type has landed, and
       only then does the page start moving */
    const start = () => {
      if (still.matches) return
      offs.push(reveals())
      if (fine.matches) { offs.push(smoothWheel()); offs.push(cursor()) }
    }
    if (root.classList.contains('ld')) {
      const lift = () => {
        root.classList.add('ld-out')
        setTimeout(() => { root.classList.remove('ld', 'ld-out'); start() }, 380)
      }
      Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(),
                    new Promise((r) => setTimeout(r, 1400))])
        .then(() => setTimeout(lift, 220))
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

/* ---------------------------------------------------------- atmosphere
   Two layers. Behind: Averlo's light, one long beam falling across the
   dark under a film of grain, in the emblem's indigo and lilac. In front:
   the emblem itself at the size of a room, in CSS 3D: the torus turns on
   its vertical axis, two orbits tilt back into perspective and carry their
   beads round (passing behind the torus and in front of it), the star
   breathes. `plain` keeps only the light, for covers that carry a drawing
   of their own. Decorative throughout: aria-hidden, no pointer events. */
export function Sphere({ className = '', plain = false }) {
  return (
    <div className={('atm ' + className).trim()} aria-hidden="true">
      <i className="atm-beam atm-beam--a" />
      <i className="atm-beam atm-beam--b" />
      <i className="atm-core" />
      {!plain && (
        <div className={('sph ' + className).trim()}>
          <div className="sph-stage">
            <i className="sph-halo" />
            <i className="sph-ring" />
            <div className="sph-torus"><i /><i /><i /></div>
            <div className="sph-orbit"><i className="sph-path" /><i className="sph-bead" /></div>
            <div className="sph-orbit sph-orbit--2"><i className="sph-path" /><i className="sph-bead" /></div>
            <svg className="sph-star" viewBox="0 0 40 40">
              <path d="M20 0 Q21 19 40 20 Q21 21 20 40 Q19 21 0 20 Q19 19 20 0Z" />
            </svg>
          </div>
          <i className="sph-grain" />
        </div>
      )}
      <i className="atm-grain" />
    </div>
  )
}

/* ---------------------------------------------------------- the arch
   Averlo's way into its footer, ported from how their page draws it and
   recoloured in the emblem's indigo.

   One small canvas (360 x 216, scaled to the screen) is fixed over the
   whole screen, above the footer's own content. Over the footer it paints
   the colour of the section above down to a soft edge, a band of light
   through lilac and indigo, then night (as Averlo's does); over the page
   above the footer it is clear except for the arch, so the arch can trail
   the scroll on the way back up without being cut off at the footer.
   Two phases, both driven by the scroll:

     1. while the footer rises to the top of the screen, the crest climbs
        from below the bottom edge to near the top (the sides rise less,
        so it reads as an arch);
     2. once the footer is pinned, the crest and the sides go on up and
        off the top, and the night fades out from under it, uncovering
        the footer's content.

   The drawn position follows the scroll position with a lag, capped at a
   full sweep per 1.45s, so it flows on for a moment after the wheel stops,
   and eases back down exactly the same way when you scroll up. The ramp's first
   colour is read from the section that ends at the footer's top edge.
   Without JS, or with reduced motion, the footer shows a still dome in
   the same colours instead (CSS). */
const AW = 360, AH = 216
const clamp01 = (x) => Math.max(0, Math.min(1, x))
const sstep = (e0, e1, x) => { const t = clamp01((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t) }
/* across the screen: 0 at the centre, 1 at the edges. Two profiles: a wide,
   soft bell (the arc as it first appears, nearly flat) and a pointed one
   with a sharp crest. The drawn edge goes from the first to the second as
   the arch climbs, and back again on the way down. */
const XN = Float32Array.from({ length: AW }, (_, i) => (2 * i) / (AW - 1) - 1)
const BELL = XN.map((n) => (1 - Math.exp(-1.2 * n * n)) / (1 - Math.exp(-1.2)))
const POINT = XN.map((n) => (1 - Math.exp(-1.7 * Math.abs(n))) / (1 - Math.exp(-1.7)))
const PROF = new Float32Array(AW)
const FADE = Float32Array.from({ length: 512 }, (_, i) => sstep(0.75, 1, i / 511))
// the overlay is clear above the arch (where Averlo repeats the page colour)
// and comes up through the band's light edge
const INK = Float32Array.from({ length: 512 }, (_, i) => sstep(0.08, 0.3, i / 511))
function shape(g, pin) {
  return {
    peak: 1.24 - g / pin - 0.56 * sstep(pin, 1, g),
    edge: 1.2 - 0.46 * sstep(0, pin, g) - sstep(pin - 0.05, 1, g),
    reveal: sstep(pin, 0.98, g),
  }
}
const light = ([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b > 128
function ramp(page) {
  const [r, g, b] = page
  return [[0, r, g, b], [0.12, r, g, b],
    ...(light(page) ? [[0.25, 226, 222, 250], [0.38, 167, 156, 246]] : [[0.25, 30, 24, 82], [0.38, 100, 88, 220]]),
    [0.48, 91, 70, 232], [0.61, 52, 38, 170], [0.74, 28, 20, 92], [0.86, 16, 14, 48], [1, 11, 10, 31]]
}
// the colour of whatever ends exactly at the footer's top edge
function pageColour(foot) {
  const top = foot.getBoundingClientRect().top
  let el = foot.previousElementSibling, c = [255, 255, 255]
  while (el) {
    const m = getComputedStyle(el).backgroundColor.match(/[\d.]+/g)
    if (m && (m.length < 4 || Number(m[3]) > 0.9)) c = [Number(m[0]), Number(m[1]), Number(m[2])]
    el = [...el.children].reverse().find((k) => {
      const r = k.getBoundingClientRect()
      return r.width >= 0.9 * window.innerWidth && Math.abs(r.bottom - top) < 4
    }) || null
  }
  return c
}
/* The arch is a function of where the page is, not of time, so scrolling
   back up plays exactly the frames scrolling down played, in reverse, at
   whatever pace the scroll goes. The curve (LATE) holds the arch back
   behind the footer's edge, so it grows up from below the edge rather than
   riding on it; a light ease, the same both ways, smooths wheel steps. */
const LATE = 2
function follow(cur, want, dt) {
  const o = cur + (want - cur) * (1 - Math.exp(-dt / 70))
  return Math.abs(want - o) < 4e-4 ? want : o
}

export function FootArch() {
  const ref = useRef(null)
  useEffect(() => {
    const cv = ref.current
    const foot = cv && cv.closest('footer')
    const stage = foot && foot.querySelector('.ft-in')
    /* a fixed, full-screen overlay, clear except for the arch: so the arch
       can trail the scroll the same way in both directions, receding down
       over the section above on the way back up, never cut off by the
       footer's edge */
    const ctx = cv && cv.getContext && cv.getContext('2d')
    if (!cv || !foot || !stage || !ctx) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    foot.setAttribute('data-animated', '')
    const img = ctx.createImageData(AW, AH)
    const px = new Uint32Array(img.data.buffer)
    // two copies of the ramp: solid (over the footer, where the colour of
    // the section above is painted in, as Averlo does) and clear above the
    // arch (over the page above the footer, where only the arch is drawn)
    const lut = new Uint8ClampedArray(512 * 4), lut32 = new Uint32Array(lut.buffer)
    const lutC = new Uint8ClampedArray(512 * 4), lutC32 = new Uint32Array(lutC.buffer)
    const setPage = (c) => {
      const st = ramp(c)
      for (let i = 0, j = 1; i < 512; i++) {
        const t = i / 511
        while (j < st.length - 1 && t > st[j][0]) j++
        const a = st[j - 1], b = st[j], f = clamp01((t - a[0]) / (b[0] - a[0]))
        for (let k = 0; k < 3; k++) lut[i * 4 + k] = a[k + 1] + (b[k + 1] - a[k + 1]) * f
      }
    }
    const paint = (g, edgeRow, pin, shift = 0) => {
      const { peak, edge, reveal } = shape(g, pin)
      const w = 0.85 * sstep(0.05, pin * 0.95, g)
      for (let x = 0; x < AW; x++) PROF[x] = BELL[x] + (POINT[x] - BELL[x]) * w
      for (let i = 0; i < 512; i++) {
        const a = 1 - reveal * FADE[i]
        lut[i * 4 + 3] = 255 * a
        lutC[i * 4] = lut[i * 4]; lutC[i * 4 + 1] = lut[i * 4 + 1]; lutC[i * 4 + 2] = lut[i * 4 + 2]
        lutC[i * 4 + 3] = 255 * a * INK[i]
      }
      for (let x = 0; x < AW; x++) {
        const n = peak + (edge - peak) * PROF[x]
        const band = 0.54 - 0.14 * PROF[x]
        const step = 512 / (AH * band)
        let l = 512 * (0.5 - (n + shift / AH) / band)
        for (let y = 0, o = x; y < AH; y++, o += AW, l += step) {
          const k = Math.min(511, Math.max(0, l | 0))
          px[o] = y >= edgeRow ? lut32[k] : lutC32[k]
        }
      }
      ctx.putImageData(img, 0, 0)
    }
    let g = 0, last = 0, raf = 0
    const tick = (now) => {
      raf = 0
      const top = foot.getBoundingClientRect().top
      const h = cv.offsetHeight
      if (top >= h && !g) return
      const run = Math.min(stage.offsetTop, foot.offsetHeight - h)
      const pin = h / (h + run)
      if (!g) setPage(pageColour(foot))
      const focus = stage.querySelector('a:focus-visible, button:focus-visible')
      const want = focus ? 1 : top >= h - 1 ? 0 : top <= 1 - run ? 1 : Math.pow((h - top) / (h + run), LATE)
      g = focus ? 1 : follow(g, want, Math.min(34, now - last))
      last = now
      cv.style.visibility = g > 0 ? 'visible' : 'hidden'
      // canvas rows from here down are over the footer itself
      // the point never rises past the footer's top edge: scrolled back up
      // faster than the arch eases down, the arch keeps its eased shape and
      // rides down with the footer instead (in fractions of a row, so it
      // moves as smoothly as the page). The crest, where the band first
      // tints, sits at row AH * (peak - 0.42 * 0.54).
      let shift = 0
      if (g > 0 && top > 0) shift = Math.max(0, (top / h) * AH - AH * (shape(g, pin).peak - 0.2268))
      if (g > 0) paint(g, Math.max(0, Math.floor((top / h) * AH) - 1), pin, shift)
      // never over the section above: the arch lives inside the footer
      cv.style.clipPath = top > 0 ? `inset(${Math.max(0, Math.floor(top) - 1)}px 0 0 0)` : ''
      if (g !== want) kick()
    }
    function kick() { if (!raf) raf = requestAnimationFrame(tick) }
    setPage(pageColour(foot))
    kick()
    const ro = new ResizeObserver(kick); ro.observe(document.body)
    window.addEventListener('scroll', kick, { passive: true })
    window.addEventListener('resize', kick)
    foot.addEventListener('focusin', kick); foot.addEventListener('focusout', kick)
    return () => {
      cancelAnimationFrame(raf); ro.disconnect()
      window.removeEventListener('scroll', kick); window.removeEventListener('resize', kick)
      foot.removeEventListener('focusin', kick); foot.removeEventListener('focusout', kick)
      foot.removeAttribute('data-animated')
    }
  }, [])
  return <canvas ref={ref} className="ft-wave" width={AW} height={AH} aria-hidden="true" />
}
