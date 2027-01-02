/* The sphere in the company's name, coming up behind an inside cover. Its
   edge is lit with the same light as the footer's arch and the rails'
   horizon; `phase` (0 to 3) moves where that light falls, so each page has
   its own hour. A bead rides an orbit round it, as in the emblem. Still by
   default; it rises with the scroll where the browser can tie the two
   together (styles/14-horizon.css). Decorative. */
export function Planet({ phase = 0 }) {
  return (
    <div className={'planet planet--' + phase} aria-hidden="true">
      <div className="planet-in">
        <i className="planet-glow" />
        <i className="planet-body" />
        <span className="planet-orbit"><i /></span>
      </div>
    </div>
  )
}
