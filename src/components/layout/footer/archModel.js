/* The rails' horizon (sections/rail/horizon.js): the size of its small canvas
   and its colours, from the page through lilac and indigo to night. The
   footer's edge is drawn in CSS with the same colours. */
export const AW = 360, AH = 216
const light = ([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b > 128
export function ramp(page) {
  const [r, g, b] = page
  return [[0, r, g, b], [0.12, r, g, b],
    ...(light(page) ? [[0.25, 226, 222, 250], [0.38, 167, 156, 246]] : [[0.25, 30, 24, 82], [0.38, 100, 88, 220]]),
    [0.48, 91, 70, 232], [0.61, 52, 38, 170], [0.74, 28, 20, 92], [0.86, 16, 14, 48], [1, 11, 10, 31]]
}
