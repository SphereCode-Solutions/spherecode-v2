import { useId } from 'react'
import useReducedMotion from '@/hooks/useReducedMotion'

/* ------------------------------------------------------------------- mark */
/* The real SphereCode emblem, redrawn as vector so it stays crisp at 31px and
   can take the page's own background in its knockout halo. Every figure is
   measured off public/images/spherecode-logo.png rather than eyeballed:
   the ring, the vertical torus, the orbit it is threaded through, the
   four-point star and the bead riding the orbit. The wordmark stays live text
   — it has to match the nav's own font and invert with it, which a flat image
   cannot do, and it keeps the name selectable and searchable. */
export function Emblem({ className = 'logo-mark' }) {
  /* several instances render on one page (bar, menus, footer) and an SVG
     gradient is addressed by id, so the ids have to be per-instance or the
     document carries duplicates. */
  const uid = useId().replace(/:/g, '')
  const g = (n) => `sc-${uid}-${n}`
  const cls = className
  const still = useReducedMotion()
  return (
    <span className={cls + ' emb'} aria-hidden="true">
    <svg viewBox="0 0 64 64" focusable="false">
      <defs>
        <linearGradient id={g('r')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#5576F9" />
          <stop offset=".5" stopColor="#A66BDF" />
          <stop offset="1" stopColor="#FF69C3" />
        </linearGradient>
        <linearGradient id={g('t')} x1=".2" y1="0" x2=".8" y2="1">
          <stop offset="0" stopColor="#D7AEEA" />
          <stop offset=".45" stopColor="#7FD6E6" />
          <stop offset="1" stopColor="#5B33B4" />
        </linearGradient>
        <linearGradient id={g('o')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#79C8B2" />
          <stop offset=".55" stopColor="#B9B2EE" />
          <stop offset="1" stopColor="#7367D4" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="30" fill="none"
              stroke={`url(#${g('r')})`} strokeWidth="1.17" />
      {/* the torus is a donut, not a stroke: its inner void sits left of the
          outer one, which is what gives the right wall its weight */}
      <path d="M32.78 8.16a6.48 23.06 0 1 0 .01 0z M32 12.31a4.66 18.65 0 1 1 -.01 0z"
            fillRule="evenodd" fill={`url(#${g('t')})`} />
      <ellipse cx="32.78" cy="31.61" rx="23.32" ry="3.89" fill="none"
               stroke={`url(#${g('o')})`} strokeWidth="1.68" />
      {/* star and bead sit in front, so they carry a hairline of whatever is
          behind the logo — on paper, on the dark band, over the cover photo */}
      <path d="M22.41 21.25 Q22.96 29.38 31.21 29.93 Q22.96 30.48 22.41 38.61
               Q21.86 30.48 11.31 29.93 Q21.86 29.38 22.41 21.25Z"
            fill="#5B46E8" stroke="var(--logo-bg,#FAF9F6)" strokeWidth="1.1"
            paintOrder="stroke" />
      {/* the bead rides the orbit, which is what the drawing always
          implied. Rendered still when reduced motion is asked for. */}
      {still && <circle cx="15.16" cy="34.07" r="2.53" fill="#CFC6F2"
                        stroke="var(--logo-bg,#FAF9F6)" strokeWidth="1.1" paintOrder="stroke" />}
    </svg>
    {/* Moving, the bead is a dot over the drawing rather than part of it: an
        SVG shape that moves (by animateMotion or by CSS) makes the browser
        lay out the whole page every frame, on every page, for as long as it
        is open. A dot moved by transform is the graphics card's alone.
        (emb-orbit is the size of the emblem, so its translate is in emblem
        widths; see logoBead in styles/11-details.css.) */}
    {!still && <i className="emb-orbit"><i className="emb-bead" /></i>}
    </span>
  )
}
