/* Number formatting shared by the calculators, tables and figures. */
export const fmt = (x) => x.toLocaleString('en-US')
export const money = (x) => '$' + fmt(Math.round(x))
export const count = (x) => (Math.abs(x % 1) > 0.049 ? x.toFixed(1) : String(Math.round(x)))

export function clampNum(f, raw) {
  // commas, spaces and a stray $ are all things people type; strip them
  const x = parseFloat(String(raw).replace(/[^0-9.-]/g, ''))
  if (!Number.isFinite(x)) return f.value
  return Math.min(f.max, Math.max(f.min, x))
}
