/* =====================================================================
   The home hero's ring: tiles hung on the inside of a cylinder, with the
   viewer standing inside it, toward the near wall. The far wall is small
   and the sides run up past the edges of the screen.

   One element moves (the ring, by rotateY), so a frame is one transform.
   It drifts slowly, can be dragged or flicked, and has a pause button.

   Same rule as every animation on the site: the settled state is finished
   without script. CSS places every tile from its --a (its angle) and the
   ring's --turn, so with no JS or with reduced motion the ring simply
   stands still; it can still be dragged by hand.

   Decorative: everything on it is said in words elsewhere on the page, so
   a screen reader gets one label for the whole picture.
   ===================================================================== */
import { useEffect, useRef, useState } from 'react'
import { TILES } from '@/components/sections/hero/ringTiles'
import useReducedMotion from '@/hooks/useReducedMotion'

const DRIFT = 2.4        // degrees a second
const NARROW = '(max-width: 760px), (max-width: 1100px) and (orientation: portrait)'  // as in 12-hero-ring.css
const START = -6         // degrees: no tile edge-on to the exact centre

export function HeroRing() {
  const stage = useRef(null)
  const ring = useRef(null)
  const still = useReducedMotion()
  const [paused, setPaused] = useState(false)
  const [narrow, setNarrow] = useState(() => window.matchMedia(NARROW).matches)
  const live = useRef({ turn: START, v: 0, drag: false })

  useEffect(() => {
    const mq = window.matchMedia(NARROW)
    const on = () => setNarrow(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])

  const tiles = narrow ? TILES.filter((t) => t.core) : TILES
  const step = 360 / tiles.length

  useEffect(() => {
    const el = stage.current, r = ring.current, s = live.current
    const els = [...r.children]
    const drift = still || paused ? 0 : DRIFT
    let raf = 0, last = 0, seen = false, x0 = 0, t0 = 0

    const draw = () => {
      r.style.setProperty('--turn', s.turn.toFixed(3) + 'deg')
      // tiles beside or behind the viewer are not painted
      els.forEach((t, i) => {
        const a = Math.abs(((i * step + s.turn) % 360 + 540) % 360 - 180)
        const v = a > 142 ? 'hidden' : 'visible'
        if (t.style.visibility !== v) t.style.visibility = v
      })
    }
    const tick = (now) => {
      raf = 0
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016); last = now
      if (!s.drag) {
        // a flick runs on and settles back into the drift
        s.v += (drift - s.v) * (1 - Math.exp(-dt * 2.2))
        if (Math.abs(s.v - drift) < 0.02) s.v = drift
        s.turn = (s.turn + s.v * dt) % 360
        draw()
      }
      kick()
    }
    const kick = () => {
      if (raf || !seen || document.hidden || s.drag || (!drift && !s.v)) { if (!raf) last = 0; return }
      raf = requestAnimationFrame(tick)
    }

    const perPx = () => 75 / el.clientWidth
    const down = (e) => {
      if (e.button) return
      s.drag = true; s.v = 0; x0 = e.clientX; t0 = performance.now()
      el.setPointerCapture(e.pointerId)
      el.classList.add('is-drag')
    }
    const move = (e) => {
      if (!s.drag) return
      const now = performance.now(), d = (x0 - e.clientX) * perPx()
      s.turn -= d
      s.v = s.v * 0.7 + (-d / Math.max(0.008, (now - t0) / 1000)) * 0.3
      x0 = e.clientX; t0 = now
      draw()
    }
    const up = () => {
      if (!s.drag) return
      s.drag = false
      el.classList.remove('is-drag')
      // held still before letting go: no flick
      if (still || performance.now() - t0 > 90) s.v = 0
      s.v = Math.max(-120, Math.min(120, s.v))
      kick()
    }

    draw()
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; kick() })
    io.observe(el)
    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
    document.addEventListener('visibilitychange', kick)
    return () => {
      io.disconnect()
      if (raf) cancelAnimationFrame(raf)
      s.drag = false
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up)
      document.removeEventListener('visibilitychange', kick)
    }
  }, [still, paused, step])

  return (
    <div className="ring">
      <div className="ring-stage" ref={stage} role="img"
           aria-label="A curved gallery of our client work, the stores and buildings we answer for, and the hours we cover.">
        <div className="ring-turn" ref={ring} style={{ '--turn': START + 'deg' }}>
          {tiles.map((t, i) => (
            <div key={t.id} className={'rt' + (t.tone ? ' rt--' + t.tone : '')}
                 style={{ '--a': (i * step).toFixed(3) + 'deg' }}>
              {t.body}
            </div>
          ))}
        </div>
      </div>
      <div className="wrap ring-foot">
        <span>Drag to look around</span>
        {!still && (
          <button type="button" onClick={() => setPaused((p) => !p)}>
            {paused ? 'Play' : 'Pause'}<span className="sr"> the gallery</span>
          </button>
        )}
      </div>
    </div>
  )
}
