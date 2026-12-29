/* Easing helpers shared by the motion code. */
export const clamp01 = (x) => Math.max(0, Math.min(1, x))
export const sstep = (e0, e1, x) => { const t = clamp01((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t) }
