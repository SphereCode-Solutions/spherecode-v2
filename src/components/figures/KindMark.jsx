/* One drawing per kind of software (the software page's rail), all built
   from the emblem's own parts: a ring, an orbit, a bead and the star. Each
   is the shape of the thing, not a picture of it, so nothing is claimed. */
const STAR = 'M0 -20 Q1 -1 20 0 Q1 1 0 20 Q-1 1 -20 0 Q-1 -1 0 -20Z'
const Ring = ({ r, x = 120, y = 80, c = '' }) => <circle cx={x} cy={y} r={r} className={c || undefined} />
const Bead = ({ x, y, r = 6 }) => <circle cx={x} cy={y} r={r} className="is-fill" />

const MARKS = [
  // operations: one day, three things going round it at their own pace
  <><Ring r="68" /><Ring r="46" /><Ring r="24" /><Bead x={120} y={12} /><Bead x={74} y={80} r={8} /><Bead x={137} y={97} /></>,
  // clinics: a queue, and the one being seen
  <>{[34, 72, 110].map((x) => <Ring key={x} r="18" x={x} y={80} />)}<circle cx="182" cy="80" r="40" className="is-fill" /></>,
  // dashboards: three dials
  <><path d="M40 128a80 80 0 0 1 160 0" /><path d="M64 128a56 56 0 0 1 112 0" /><path d="M88 128a32 32 0 0 1 64 0" />
    <path d="M40 128a80 80 0 0 1 120 -69.3" className="is-bold" /><path d="M64 128a56 56 0 0 1 28 -48.5" className="is-bold" /><Bead x={160} y={58.7} /></>,
  // agents: the star, with the work going round it
  <><path d={STAR} transform="translate(120 80) scale(2)" className="is-fill" /><ellipse cx="120" cy="80" rx="96" ry="26" transform="rotate(-16 120 80)" /><Bead x={212} y={54} /></>,
  // storefronts: shelves
  <>{[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={42 + (i % 3) * 54} y={26 + Math.floor(i / 3) * 56} width="46" height="48" rx="8" className={i === 4 ? 'is-fill' : undefined} />)}</>,
  // websites: one sphere, reached from anywhere
  <><Ring r="68" /><ellipse cx="120" cy="80" rx="28" ry="68" /><ellipse cx="120" cy="80" rx="68" ry="20" /><Bead x={148} y={80} r={8} /></>,
]

export function KindMark({ i }) {
  return <svg className="kind" viewBox="0 0 240 160" aria-hidden="true">{MARKS[i]}</svg>
}
