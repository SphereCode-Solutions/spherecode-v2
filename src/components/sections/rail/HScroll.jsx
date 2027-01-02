/* =====================================================================
   The rail: cards that ride over a horizon.

   It is the footer's arch, given something to carry. The section pins, the
   arch of light climbs from the bottom edge, and the heading and the cards
   pass over it as one long row, turning about the same centre as the arch.

   The row moves at one constant speed for as long as the rail is pinned. It
   does not rest on each card: a pause makes the wheel feel stuck, and the
   catching up after it feels like a snap. So nothing here eases card by card.

     tone   dusk: night rises under a daylight sky
            dawn: day rises under a night one
     leave  rise: the horizon goes on up and off the top, so the section
                  ends in the colour that was below it
            sink: it goes back down, so the section ends as it began
   On the home page a dusk rail that rises hands over to a dawn rail that
   rises: a night passes between the two, with no seam.

   Everything is a function of the scroll position, followed with a slight
   lag (as the footer does), so scrolling back plays the same frames in
   reverse. Only transform and opacity change, plus one small canvas.

   The settled state is the CSS default: without JavaScript, or with reduced
   motion asked for, or on a screen too short to hold a card, this is a plain
   native scroller with snap points.
   Keyboard users are not left behind: focusing something in a card takes
   the page to where that card is upright.
   ===================================================================== */
import { Children, useLayoutEffect, useRef } from 'react'
import { horizon, BAND } from '@/components/sections/rail/horizon'
import { clamp01, sstep } from '@/lib/math'

const WANT = '(prefers-reduced-motion: no-preference)'
const TOUCH = '(pointer: coarse)'
const LAG = 70                 // ms: how far the picture trails the scroll
const FITS = 0.86              // the smallest a card may be drawn
const TAIL = 0.75              // cards' widths of travel after the last one
const mix = (a, b, t) => a + (b - a) * t

export default function HScroll({ id, tone = 'dusk', leave = 'rise', head, label, children, className = '' }) {
  const sec = useRef(null)
  const sky = useRef(null)
  const names = Children.toArray(children).map((c) => c.props.name)

  useLayoutEffect(() => {
    const s = sec.current
    const $ = (q) => s.querySelector(q)
    const stage = $('.hs-stick'), track = $('.hs-track'), top = $('.hs-head'), foot = $('.hs-foot')
    const cards = [...track.children], links = [...foot.querySelectorAll('button')]
    const paint = horizon(sky.current, tone)
    const mq = window.matchMedia(WANT), touch = window.matchMedia(TOUCH)
    if (!paint) return
    const last = cards.length - 1
    const bar = document.querySelector('.hd')
    let on = false, raf = 0, then = 0, cur = null, lit = -1
    let H = 0, W = 0, nav = 0, R = 0, turn = 0, k = 1, cy = 0
    let gap = 0, lead = 0, v = 1, soft = 0, sizes = []

    /* how far the row has come for a scroll of y: it gathers speed over the
       first `soft` pixels, then holds it to the end. yFor is the inverse. */
    const travel = (y) => (y <= 0 ? 0 : y < soft ? (y * y) / (2 * soft) : y - soft / 2) * v
    const yFor = (i) => (lead + gap * i) / v + soft / 2

    let shown = ''
    const draw = (y) => {
      // past the last card the row glides on a little while the light leaves
      const home = lead + gap * last, end = home + gap * TAIL
      const gone = Math.min(end, travel(y))
      const pos = (gone - lead) / gap           // the card at the top, in cards
      const e = sstep(0, lead, gone)            // the arch arrives with the first card
      const o = sstep(home + gap * 0.08, end, gone)   // and leaves after the last

      const ride = cy / H - BAND * 0.42
      let crest = y < 0 ? mix(1.1, 0.74, sstep(-H * 0.7, 0, y)) : mix(0.74, ride, e)
      crest = mix(crest, leave === 'sink' ? 1.1 : -BAND - (R - Math.sqrt(Math.max(0, R * R - W * W / 4))) / H - 0.02, o)
      // while the cards pass, the light is still: no need to paint it again
      const key = crest.toFixed(4) + e.toFixed(3) + W + H
      if (key !== shown) { shown = key; paint(crest, mix(R * 1.5, R, e), W, H) }

      cards.forEach((c, i) => {
        const a = (i - pos) * turn
        const x = R * Math.sin(a)
        // past the edge it is only made clear, never hidden: it must stay in
        // reach of the keyboard and of a screen reader
        const far = Math.abs(x) > W / 2 + sizes[i][0]
        c.style.opacity = far ? '0' : ''
        if (far) return
        c.style.transform = `translate3d(${(x - sizes[i][0] / 2).toFixed(2)}px,${(cy - sizes[i][1] / 2 + R * (1 - Math.cos(a))).toFixed(2)}px,0) rotate(${a.toFixed(5)}rad) scale(${k.toFixed(4)})`
      })
      // what the bar stands over: night starts about half way into the light
      const over = (40 / H - crest) / BAND > 0.5
      s.toggleAttribute('data-night', over === (tone === 'dusk'))
      // the heading leads the row, at the row's own speed
      const away = clamp01(gone / (lead * 0.8))
      top.style.transform = `translate3d(${(-gone).toFixed(2)}px,0,0)`
      top.style.opacity = (1 - sstep(0.35, 1, away)).toFixed(3)
      top.style.pointerEvents = away > 0.6 ? 'none' : ''
      const names = sstep(0.6, 1, e) * (1 - sstep(0, 0.6, o))
      foot.style.opacity = names.toFixed(3)
      foot.style.visibility = names > 0.02 ? '' : 'hidden'
      const now = Math.max(0, Math.min(last, Math.round(pos)))
      if (now !== lit) { lit = now; links.forEach((b, i) => b.toggleAttribute('data-on', i === now)) }
    }
    const tick = (t) => {
      raf = 0
      if (!on) return
      const r = s.getBoundingClientRect()
      const want = Math.max(-H, Math.min(r.height - H, -r.top))
      // off screen it is set, not followed
      const off = r.top > H || r.bottom < 0
      const dt = Math.min(48, then ? t - then : 16); then = t
      if (cur === null || off) cur = want
      else {
        cur += (want - cur) * (1 - Math.exp(-dt / LAG))
        if (Math.abs(want - cur) < 0.4) cur = want
      }
      draw(cur)
      if (cur !== want) kick(); else then = 0
    }
    function kick() { if (!raf) raf = requestAnimationFrame(tick) }

    const measure = () => {
      if (!mq.matches) { stop(); return }
      if (!on) { on = true; s.classList.add('is-pin'); track.parentElement.scrollLeft = 0 }
      // a phone's bar slides away as you scroll; the pin is laid out once, for
      // the smaller height, so the rail never jumps
      H = touch.matches ? document.documentElement.clientHeight : window.innerHeight
      W = stage.clientWidth
      s.style.setProperty('--hs-vh', H + 'px')
      s.style.setProperty('--hs-ch', '0px')
      nav = bar ? bar.offsetTop + bar.offsetHeight : 72
      const tall = Math.max(...cards.map((c) => c.offsetHeight))
      s.style.setProperty('--hs-ch', tall + 'px')
      const wide = Math.max(...cards.map((c) => c.offsetWidth))
      const room = H - nav - foot.offsetHeight - 40
      k = Math.min(1, room / tall)
      // no room for a card at a readable size, or for the heading (a phone
      // on its side, a very small one): the plain swipe row does it better
      if (k < FITS || top.offsetHeight > H - nav - 12) { stop(); return }
      cy = nav + 16 + room / 2
      sizes = cards.map((c) => [c.offsetWidth, c.offsetHeight])
      // a wide sphere, so the cards lean only slightly as they pass
      gap = (wide + Math.max(34, W * 0.028)) * k
      // (and never so much that the feet of two neighbours touch)
      R = Math.max(gap * 6.5, W * 1.15, (gap * tall * k) / (2 * (gap - wide * k)))
      turn = gap / R
      // the first card waits just past the right edge, clear of the heading
      lead = W / 2 + wide * k * 0.6
      v = touch.matches ? 1.25 : 1.1
      soft = H * 0.3
      shown = ''
      s.style.height = H + yFor(last + TAIL) + 'px'
      kick()
    }
    const stop = () => {
      if (!on) return
      on = false
      s.classList.remove('is-pin')
      s.style.height = ''
      s.toggleAttribute('data-night', false)
      s.style.removeProperty('--hs-ch')
      for (const el of [top, foot, ...cards]) el.style.cssText = ''
    }
    const to = (i) => window.scrollTo({ top: s.getBoundingClientRect().top + window.scrollY + (i < 0 ? 0 : yFor(i)), behavior: 'smooth' })
    const onFocus = (e) => {
      // a tap or click is already on something in view; only the keyboard moves the page
      if (!on || !e.target.matches(':focus-visible')) return
      stage.scrollTop = 0; stage.scrollLeft = 0
      if (top.contains(e.target)) { to(-1); return }
      const i = cards.findIndex((c) => c.contains(e.target))
      if (i >= 0) to(i)
    }
    const onLink = (e) => { const i = links.indexOf(e.target.closest('button')); if (i >= 0) to(i) }

    let lastW = window.innerWidth
    const onResize = () => {
      if (touch.matches && window.innerWidth === lastW) return
      lastW = window.innerWidth
      measure()
    }
    measure()
    /* measured again whenever a card or the bar changes size, pinned or
       not: a font or a stylesheet that lands late can make a row that did
       not fit under the bar fit after all. Measuring twice gives the same sizes, so this
       settles. Next frame, as it changes the height of the page. */
    let again = 0
    const ro = new ResizeObserver(() => { cancelAnimationFrame(again); again = requestAnimationFrame(measure) })
    for (const el of [bar, ...cards]) if (el) ro.observe(el)
    window.addEventListener('resize', onResize)
    window.addEventListener('scroll', kick, { passive: true })
    mq.addEventListener('change', measure)
    s.addEventListener('focusin', onFocus)
    foot.addEventListener('click', onLink)
    return () => {
      ro.disconnect()
      cancelAnimationFrame(again)
      if (raf) cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('scroll', kick)
      mq.removeEventListener('change', measure)
      s.removeEventListener('focusin', onFocus)
      foot.removeEventListener('click', onLink)
      stop()
    }
  }, [tone, leave])

  return (
    <section ref={sec} id={id} className={('hs hs--' + tone + ' ' + className).trim()}
             aria-labelledby={id ? id + '-h' : undefined}>
      <div className="hs-stick">
        <canvas className="hs-sky" ref={sky} width="360" height="216" aria-hidden="true" />
        {head && <div className="wrap hs-head">{head}</div>}
        <div className="hs-view" role="region" aria-label={label} tabIndex={-1}>
          <ul className="hs-track">{children}</ul>
        </div>
        <div className="hs-foot">
          {names.map((n, i) => <button type="button" key={i}><span>{n}</span></button>)}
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
   a screenshot; `end` is the closing card that links on; `name` is the card's
   short label in the row of links under the horizon. */
export function HCard({ name, children, wide = false, end = false, className = '' }) {
  return (
    <li data-name={name} className={('hs-card' + (wide ? ' hs-card--wide' : '') + (end ? ' hs-card--end' : '')
      + ' ' + className).trim()}>
      {children}
    </li>
  )
}
