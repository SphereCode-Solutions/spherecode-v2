/* The horizon behind a rail: the footer's arch (footer/archModel.js) as the
   limb of a sphere. Same ramp, same small canvas stretched over the stage.
   `dusk` paints daylight above the edge and night below it; `dawn` is the
   other way round. */
import { clamp01 } from '@/lib/math'
import { AW, AH, ramp } from '@/components/layout/footer/archModel'

export const DAY = [255, 255, 255]
const DAWN = [[0, 11, 10, 31], [0.14, 14, 12, 42], [0.28, 30, 22, 100], [0.42, 72, 54, 208], [0.54, 110, 94, 240],
  [0.66, 172, 162, 247], [0.8, 226, 222, 250], [1, ...DAY]]
/* how much of the stage's height the light itself takes */
export const BAND = 0.46

export function horizon(canvas, tone) {
  const ctx = canvas.getContext && canvas.getContext('2d')
  if (!ctx) return null
  const img = ctx.createImageData(AW, AH)
  const px = new Uint32Array(img.data.buffer)
  const lut = new Uint8ClampedArray(512 * 4), lut32 = new Uint32Array(lut.buffer)
  const st = tone === 'dawn' ? DAWN : ramp(DAY)
  for (let i = 0, j = 1; i < 512; i++) {
    const t = i / 511
    while (j < st.length - 1 && t > st[j][0]) j++
    const a = st[j - 1], b = st[j], f = clamp01((t - a[0]) / (b[0] - a[0]))
    for (let k = 0; k < 3; k++) lut[i * 4 + k] = a[k + 1] + (b[k + 1] - a[k + 1]) * f
    lut[i * 4 + 3] = 255
  }
  /* crest: the top of the light, as a fraction of the height (over 1 is
     below the stage). r: the sphere's radius; w, h: the stage */
  return (crest, r, w, h) => {
    const step = 512 / (AH * BAND)
    for (let x = 0; x < AW; x++) {
      const dx = Math.min(r * 0.98, Math.abs((x / (AW - 1) - 0.5) * w))
      const top = crest + (r - Math.sqrt(r * r - dx * dx)) / h
      let l = -top * AH * step
      for (let y = 0, o = x; y < AH; y++, o += AW, l += step) px[o] = lut32[l < 0 ? 0 : l > 511 ? 511 : l | 0]
    }
    ctx.putImageData(img, 0, 0)
  }
}
