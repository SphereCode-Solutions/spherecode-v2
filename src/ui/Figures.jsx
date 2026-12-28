/* Drawn stand-ins for the two builds that cannot be screenshotted. Shared by
   the software page's panels and the home page's build rail, so the same
   figure never has to be drawn twice. */
/* ------------------------------------------------------- panel figures ---
   For the two builds we cannot screenshot. Both are shapes in the page's
   own line weight, not charts: no axis, no scale, no number anywhere, so
   there is nothing to source and nothing to mistake for a claim. */
export function PlanVsActual() {
  /* the fill is never longer than its track: a bar that overran read as a
     rendering fault rather than as being ahead of plan */
  const rows = [[100, 88], [93, 89], [97, 62], [85, 79], [100, 44], [78, 70], [89, 56], [71, 32]]
  return (
    <div className="sw-fig sw-fig--bars" aria-hidden="true">
      {rows.map(([plan, actual], i) => (
        <div className="sw-bar" key={i}>
          <span className="sw-bar-plan" style={{ width: plan + '%' }} />
          <span className={'sw-bar-act' + (i === 4 ? ' is-acc' : '')} style={{ width: actual + '%' }} />
        </div>
      ))}
      <p className="sw-fig-cap mono">Planned <i>&middot;</i> actually built</p>
    </div>
  )
}

export function Signals() {
  const pts = [4, 26, 18, 44, 38, 70, 62, 92]
  const d = pts.map((v, i) => `${i === 0 ? 'M' : 'L'}${(i / (pts.length - 1)) * 300} ${96 - v * 0.82}`).join(' ')
  return (
    <div className="sw-fig sw-fig--sig" aria-hidden="true">
      <svg viewBox="0 0 300 100" className="sw-sig-svg">
        {[24, 48, 72].map((y) => <line key={y} className="sw-sig-rule" x1="0" y1={y} x2="300" y2={y} />)}
        <path className="sw-sig-line" d={d} />
        <circle className="sw-sig-dot" cx="300" cy={96 - 92 * 0.82} r="4" />
      </svg>
      <ul className="sw-sig-tiles">
        <li><span /><span /></li>
        <li><span /><span /></li>
        <li><span /><span /></li>
      </ul>
      <p className="sw-fig-cap mono">One view <i>&middot;</i> whoever is asking</p>
    </div>
  )
}

