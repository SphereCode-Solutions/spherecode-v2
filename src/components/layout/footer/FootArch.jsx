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
import { useEffect, useRef } from 'react'
import { clamp01, sstep } from '@/lib/math'
import { AW, AH, BELL, POINT, FADE, INK, shape, ramp, pageColour, LATE, follow } from '@/components/layout/footer/archModel'

const PROF = new Float32Array(AW)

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
    const small = window.matchMedia('(max-width: 1100px), (pointer: coarse)')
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
      /* desktop: the sweep ends as the footer reaches the bottom of the page.
         Phones and tablets: it ends just before the content's top edge comes
         up into the screen, so the content is never under the arch */
      const run = small.matches
        ? Math.max(h * 0.2, stage.offsetTop - window.innerHeight * 0.94)
        : Math.min(stage.offsetTop, foot.offsetHeight - h)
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
