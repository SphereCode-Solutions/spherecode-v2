/* The arch's geometry and colour: pure functions and lookup tables for
   FootArch.jsx, kept apart from the drawing so the shape can be read alone. */
import { sstep } from '@/lib/math'

export const AW = 360, AH = 216
/* across the screen: 0 at the centre, 1 at the edges. Two profiles: a wide,
   soft bell (the arc as it first appears, nearly flat) and a pointed one
   with a sharp crest. The drawn edge goes from the first to the second as
   the arch climbs, and back again on the way down. */
const XN = Float32Array.from({ length: AW }, (_, i) => (2 * i) / (AW - 1) - 1)
export const BELL = XN.map((n) => (1 - Math.exp(-1.2 * n * n)) / (1 - Math.exp(-1.2)))
export const POINT = XN.map((n) => (1 - Math.exp(-1.7 * Math.abs(n))) / (1 - Math.exp(-1.7)))
export const FADE = Float32Array.from({ length: 512 }, (_, i) => sstep(0.75, 1, i / 511))
// the overlay is clear above the arch (where Averlo repeats the page colour)
// and comes up through the band's light edge
export const INK = Float32Array.from({ length: 512 }, (_, i) => sstep(0.08, 0.3, i / 511))
export function shape(g, pin) {
  return {
    peak: 1.24 - g / pin - 0.56 * sstep(pin, 1, g),
    edge: 1.2 - 0.46 * sstep(0, pin, g) - sstep(pin - 0.05, 1, g),
    reveal: sstep(pin, 0.98, g),
  }
}
const light = ([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b > 128
export function ramp(page) {
  const [r, g, b] = page
  return [[0, r, g, b], [0.12, r, g, b],
    ...(light(page) ? [[0.25, 226, 222, 250], [0.38, 167, 156, 246]] : [[0.25, 30, 24, 82], [0.38, 100, 88, 220]]),
    [0.48, 91, 70, 232], [0.61, 52, 38, 170], [0.74, 28, 20, 92], [0.86, 16, 14, 48], [1, 11, 10, 31]]
}
// the colour of whatever ends exactly at the footer's top edge
export function pageColour(foot) {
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
export const LATE = 2
export function follow(cur, want, dt) {
  const o = cur + (want - cur) * (1 - Math.exp(-dt / 70))
  return Math.abs(want - o) < 4e-4 ? want : o
}
