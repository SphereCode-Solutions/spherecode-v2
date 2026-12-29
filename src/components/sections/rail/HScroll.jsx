/* =====================================================================
   The horizontal rail: vertical scroll drives a row of cards sideways.

   The section pins to the viewport, and while you scroll down through it
   the row slides left by exactly the distance it overflows, so the last
   card arrives as the section lets go. It is the effect asked for on the
   home and software pages, built the way every other animation on this
   site is built:

     The settled state is the CSS default. Without JavaScript, or with
     reduced motion asked for, this is a plain native scroller with snap
     points — swipe it, shift-scroll it, tab
     through it. JS opts the section INTO pinning only once it knows frames
     are coming and the row really overflows. A dead script can never leave
     cards stranded off-screen.

   Pinned, the section is made exactly as tall as the viewport plus the
   overflow, so a pixel of scroll is a pixel of travel: no easing to fight,
   no scroll-jacking of the wheel. Keyboard users are not left behind —
   focusing a card that is out of view scrolls the page to the point where
   that card is on screen.

   Only transform is animated, on one element, inside rAF.
   ===================================================================== */
import { useLayoutEffect, useRef } from 'react'

const WANT = '(prefers-reduced-motion: no-preference)'

/* one card's angle for its place across the screen, c (-1 at the left
   edge, 0 at the centre, 1 at the right); flat leaves out the turn in depth */
const cardTf = (c, flat) => {
  const y = c * 54 + c * c * 10
  return flat
    ? `translate3d(0,${y.toFixed(1)}px,0) rotate(${(c * 3.2).toFixed(2)}deg) scale(${(1 - Math.abs(c) * 0.05).toFixed(3)})`
    : `translate3d(0,${y.toFixed(1)}px,0) rotateZ(${(c * 3.2).toFixed(2)}deg) rotateY(${(c * -11).toFixed(2)}deg) scale(${(1 - Math.abs(c) * 0.05).toFixed(3)})`
}
const TOUCH = '(pointer: coarse)'

export default function HScroll({ id, tone = 'paper', head, label, children, className = '' }) {
  const sec = useRef(null)
  const view = useRef(null)
  const track = useRef(null)

  useLayoutEffect(() => {
    const s = sec.current, v = view.current, t = track.current
    if (!s || !v || !t) return
    const mq = window.matchMedia(WANT)
    let dist = 0, on = false, raf = 0, hold = 0, lift = 0
    const still = window.matchMedia('(prefers-reduced-motion: reduce)')
    const cards = [...t.children]
    let lastX = null, lean = 0
    /* The screen height the pin is laid out for. On a phone or tablet the
       browser bar slides away as you scroll, which changes innerHeight every
       few frames; laying the pin out again each time would make the rail
       jump. There the pin is sized once to the smaller (bar shown) height,
       and only redone when the width changes (rotation). */
    const touch = window.matchMedia(TOUCH)
    let VH = 0, lastW = 0
    const vh = () => VH || window.innerHeight
    const readVH = () => {
      VH = touch.matches ? document.documentElement.clientHeight : window.innerHeight
      s.style.setProperty('--hs-vh', VH + 'px')
    }

    /* The angled motion. Each card's place across the screen, c (-1 at the
       left edge, 0 at the centre, 1 at the right), sets it on a slope: lower
       and tipped clockwise on the right, higher and level-going on the
       left, turned in depth toward the centre and a touch smaller off it.
       The row also leans (skewX) with how fast it is travelling, and comes
       back upright, eased, once it stops. Transform only. */
    /* Each card's centre in the row, and where the row starts on screen,
       are measured once (geo(), on every layout change); a frame then only
       does arithmetic and writes transforms, never reads the layout back. */
    let mids = [], left = 0, k = 1
    const geo = () => {
      const tf = t.style.transform
      t.style.transform = ''
      for (const el of cards) el.style.transform = ''
      left = v.getBoundingClientRect().left
      mids = cards.map((el) => el.offsetLeft + el.offsetWidth / 2)
      t.style.transform = tf
    }
    const fan = (x) => {
      if (still.matches) return false
      const vw = window.innerWidth
      const amp = ampOf(vw)
      // a touch screen gets the slope and the tilt but not the turn in depth
      // or the lean with speed: both cost a phone frames it cannot spare
      const flat = touch.matches
      const d = lastX === null ? 0 : x - lastX
      lastX = x
      if (flat) lean = 0
      else {
        lean += (Math.max(-9, Math.min(9, d * 0.22)) - lean) * 0.2
        if (Math.abs(lean) < 0.02) lean = 0
      }
      for (let i = 0; i < cards.length; i++) cards[i].style.transform = cardTf(place(i, x, vw, amp), flat)
      return lean !== 0
    }
    // a phone shows one card at a time, so the angles are gentler there
    const ampOf = (vw) => (vw < 700 ? 0.5 : vw < 1100 ? 0.75 : 1)
    const place = (i, x, vw, amp) =>
      Math.max(-1.6, Math.min(1.6, (left + k * (mids[i] + x) - vw / 2) / (vw / 2))) * amp

    /* Touch screens: the browser scrolls the page on its own thread, and a
       row moved from script every frame trails a finger by a frame or more,
       which reads as lag. Where the browser can tie an animation to the
       scroll itself (ViewTimeline), the row, every card's angle and the
       progress bar are handed to it as keyframes over the pin, and run with
       the scroll at its own rate; no script runs while you scroll. */
    let anims = []
    const unlink = () => { for (const a of anims) a.cancel(); anims = [] }
    const link = () => {
      unlink()
      const tl = new window.ViewTimeline({ subject: s, axis: 'block' })
      const range = {
        timeline: tl, fill: 'both', easing: 'linear',
        rangeStart: { rangeName: 'contain', offset: CSS.px(hold + lift) },
        rangeEnd: { rangeName: 'contain', offset: CSS.percent(100) },
      }
      anims.push(t.animate([{ transform: 'translate3d(0,0,0)' }, { transform: `translate3d(${-dist}px,0,0)` }], range))
      const vw = window.innerWidth, amp = ampOf(vw), N = 24
      if (!still.matches) cards.forEach((el, i) => {
        const kf = []
        for (let j = 0; j <= N; j++) kf.push({ offset: j / N, transform: cardTf(place(i, -(j / N) * dist, vw, amp), true) })
        anims.push(el.animate(kf, range))
      })
      const bar = s.querySelector('.hs-bar i')
      if (bar) anims.push(bar.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], range))
    }
    const linked = () => touch.matches && 'ViewTimeline' in window && typeof CSS !== 'undefined' && !!CSS.px
    const unfan = () => { for (const el of cards) el.style.transform = ''; t.classList.remove('is-fan') }

    const update = () => {
      raf = 0
      if (!on || anims.length) return
      const r = s.getBoundingClientRect()
      // nothing to move while the rail is off screen; it was left settled
      // at its start or its end on the way out
      const h = vh()
      if (r.bottom < -h * 0.25 || r.top > h * 1.25) { lean = 0; lastX = null; return }
      /* the first stretch of the pin is a hold: the row stays put while its
         first cards reveal and can be looked at, then it starts to travel */
      const run = r.height - h - hold - lift
      const p = run > 0 ? Math.min(1, Math.max(0, (-r.top - lift - hold) / run)) : 0
      const x = -p * dist
      const going = fan(x)
      t.style.transform = lean ? `translate3d(${x.toFixed(1)}px,0,0) skewX(${(-lean).toFixed(2)}deg)` : `translate3d(${x.toFixed(1)}px,0,0)`
      s.style.setProperty('--hs-p', p.toFixed(4))
      if (going) raf = requestAnimationFrame(update)
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update) }
    /* not pinned (touch, narrow): the native scroller gets the same angles */
    let vraf = 0
    const native = () => { vraf = 0; if (!on && fan(-v.scrollLeft)) vraf = requestAnimationFrame(native) }
    const onView = () => { if (!on && !vraf) vraf = requestAnimationFrame(native) }

    const measure = () => {
      if (!still.matches) t.classList.add('is-fan'); else unfan()
      t.classList.toggle('is-flat', touch.matches)
      if (!mq.matches) { stop(); k = 1; geo(); onView(); return }
      readVH()
      if (!on) { on = true; s.classList.add('is-pin'); v.scrollLeft = 0 }
      hold = Math.round(vh() * (touch.matches ? 0.4 : 0.75))
      s.style.setProperty('--hs-hold', hold + 'px')
      fit()
      // the track is max-content wide in both modes; read after fit(), which
      // may widen the view when the row is drawn smaller
      dist = Math.max(0, t.scrollWidth - v.clientWidth)
      if (dist < 48) { stop(); k = 1; geo(); onView(); return }
      s.style.setProperty('--hs-dist', dist + 'px')
      geo()
      if (linked()) { for (const el of cards) el.style.transform = ''; t.style.transform = ''; link() }
      else { unlink(); update() }
    }
    /* The stage is one screen tall. Cards are never cut to fit it:
       1. if the head and the tallest card fit together, both stay pinned;
       2. if not (a short laptop screen), the head scrolls away first and the
          cards pin alone, with the whole screen under the header;
       3. if the cards are still taller than that, the row is drawn smaller
          (transform, so the layout and the travel stay exact). */
    const unscale = () => {
      v.style.width = ''; v.style.transform = ''; v.style.marginTop = ''; v.style.marginBottom = ''
    }
    const fit = () => {
      const st = s.querySelector('.hs-stick')
      if (!st) return
      unscale()
      s.style.setProperty('--hs-room', 'none')
      s.style.setProperty('--hs-lift', '0px')
      s.classList.remove('is-lift')
      const cs = getComputedStyle(st)
      const pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom)
      const head = s.querySelector('.hs-head'), foot = s.querySelector('.hs-foot')
      const hm = head ? head.offsetHeight + parseFloat(getComputedStyle(head).marginBottom) : 0
      const fh = foot ? foot.offsetHeight + parseFloat(getComputedStyle(foot).marginTop || 0) : 0
      const need = Math.max(1, ...cards.map((c) => c.offsetHeight))
      const base = vh() - pad - fh - 8
      let room = base - hm
      lift = 0
      // a small squeeze keeps the head on screen; more than that, lift it
      if (room / need < 0.88 && hm > 0) {
        lift = Math.round(hm)
        room = base
        s.classList.add('is-lift')
        s.style.setProperty('--hs-lift', lift + 'px')
      }
      k = Math.max(0.7, Math.min(1, room / need))
      s.style.setProperty('--hs-room', Math.max(240, room / k) + 'px')
      if (k < 0.995) {
        const h = v.offsetHeight
        const pb = parseFloat(getComputedStyle(v).paddingTop) || 0
        v.style.width = (100 / k) + '%'
        v.style.transform = `scale(${k.toFixed(4)})`
        const m = -(pb + ((1 - k) * h) / 2) + 'px'
        v.style.marginTop = m; v.style.marginBottom = m
      }
      // lifted, the cards sit in the middle of the screen rather than at its top
      const gap = lift ? Math.max(0, Math.round((room - need * k) / 2)) : 0
      if (gap) v.style.marginTop = (parseFloat(getComputedStyle(v).marginTop) || 0) + gap + 'px'
    }
    const stop = () => {
      unlink()
      if (!on) return
      on = false
      s.classList.remove('is-pin')
      s.style.removeProperty('--hs-dist')
      s.style.removeProperty('--hs-hold')
      s.style.removeProperty('--hs-room')
      s.style.removeProperty('--hs-lift')
      s.classList.remove('is-lift')
      unscale(); lift = 0
      t.style.transform = ''
    }

    /* a card focused from the keyboard is brought on screen by scrolling the
       page to the point in the pin where it is visible */
    const onFocus = (e) => {
      if (!on) return
      // .hs-track is position:relative, so a card's offsetLeft is its x in the row
      const card = e.target.closest('.hs-card')
      if (!card) return
      const left = card.offsetLeft
      const want = Math.min(dist, Math.max(0, left - parseFloat(getComputedStyle(t).paddingLeft || 0)))
      const run = s.offsetHeight - vh() - hold - lift
      const top = s.getBoundingClientRect().top + window.scrollY + lift + hold + (dist ? (want / dist) * run : 0)
      window.scrollTo({ top, behavior: 'auto' })
    }

    measure()
    lastW = window.innerWidth
    // a desktop window resized in height needs a new layout; a phone's bar
    // sliding in and out does not (see VH above)
    const onResize = () => {
      if (touch.matches && window.innerWidth === lastW) return
      lastW = window.innerWidth
      measure()
    }
    window.addEventListener('resize', onResize)
    const ro = new ResizeObserver(measure)
    ro.observe(t); ro.observe(v)
    const hd = s.querySelector('.hs-head'); if (hd) ro.observe(hd)
    mq.addEventListener('change', measure)
    window.addEventListener('scroll', onScroll, { passive: true })
    v.addEventListener('scroll', onView, { passive: true })
    window.addEventListener('scroll', onView, { passive: true })
    t.addEventListener('focusin', onFocus)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', onResize)
      mq.removeEventListener('change', measure)
      window.removeEventListener('scroll', onScroll)
      v.removeEventListener('scroll', onView)
      window.removeEventListener('scroll', onView)
      t.removeEventListener('focusin', onFocus)
      if (raf) cancelAnimationFrame(raf)
      if (vraf) cancelAnimationFrame(vraf)
      stop(); unfan()
    }
  }, [])

  return (
    <section ref={sec} id={id} className={('hs hs--' + tone + ' ' + className).trim()}
             aria-labelledby={id ? id + '-h' : undefined}>
      <div className="hs-stick">
        {head && <div className="wrap hs-head">{head}</div>}
        <div className="hs-view" ref={view} role="region" aria-label={label} tabIndex={-1}>
          <ul className="hs-track" ref={track}>{children}</ul>
        </div>
        <div className="wrap hs-foot" aria-hidden="true">
          <span className="hs-bar"><i /></span>
          <span className="hs-hint mono">Scroll</span>
        </div>
      </div>
    </section>
  )
}

/* The rail's head, laid out like an editorial section's (number in the
   margin, heading, one line of prose) so a rail reads as a chapter of the
   same page rather than as a widget dropped into it. `aside` sits hard
   right on the same baseline — a link onward, usually. */
export function RailHead({ id, n, title, children, lead, note, aside }) {
  return (
    <div className="hs-head-in">
      {n && <span className="hs-n mono" aria-hidden="true">{n}</span>}
      <div className="hs-head-t">
        <h2 className="d2 hs-h" id={id + '-h'}>{title}</h2>
        {lead && <p className="hs-p">{lead}</p>}
        {children && <p className="hs-p">{children}</p>}
      </div>
      {(note || aside) && (
        <div className="hs-aside">
          {note && <p className="hs-note"><span className="pm-note-l mono">Note</span>{note}</p>}
          {aside}
        </div>
      )}
    </div>
  )
}

/* One card in the rail. `wide` doubles the measure for a card that carries
   a screenshot; `end` is the closing card that links on. */
export function HCard({ children, wide = false, end = false, className = '' }) {
  return (
    <li className={('hs-card' + (wide ? ' hs-card--wide' : '') + (end ? ' hs-card--end' : '')
      + ' ' + className).trim()}>
      {children}
    </li>
  )
}
