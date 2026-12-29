const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#%+*'

/* the label decodes: each character runs through random glyphs and lands,
   left to right. A screen reader is given the real text up front. */
export function decode(el) {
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
