import { BrandLogo } from '@/components/brand/BrandLogos'
import { Reveal } from '@/components/motion/Reveal'

/* ============================================================ logo wall ===
   One row of marks, every one at the same height and in one grey.

   The job here is recognition and nothing more: somebody finds their own
   stack at a glance and stops reading. Brand colour is what we give up for
   that. A dozen palettes at once is noise, and full-colour marks read as a
   partner page — which is not ours to imply, so the line under the wall says
   so plainly rather than hiding in a footnote. It sits directly beneath the
   marks because that is where the eye already is.

   Each mark is the company's own artwork, re-inked and not redrawn; see
   scripts/gen-logos.mjs and data/marks.json. Some of these companies publish
   no mark we could obtain, and a traced trademark would be worse than a plain
   name — so `also` names them in the caption rather than on the wall. Setting
   them in type at logo size was the first try and it read as a louder second
   tier, which is the opposite of what a name-only entry should be.

   Equal height is not equal apparent size, so each mark carries its own
   optical nudge (`k`) and its own aspect (`r`); the row gives the height and
   lets both of those decide the width. */
const andList = (xs) =>
  xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' and ' + xs[xs.length - 1]

export function LogoWall({ marks = [], also = [], note }) {
  return (
    <Reveal className="wall">
      <ul className="wall-row">
        {marks.map((n) => (
          <li key={n}><BrandLogo name={n} /></li>
        ))}
      </ul>
      <p className="wall-cap">
        {also.length > 0 && <><b>Also {andList(also)}.</b>{' '}</>}
        {note}
      </p>
    </Reveal>
  )
}
