/* ---------------------------------------------------------- atmosphere
   Two layers. Behind: Averlo's light, one long beam falling across the
   dark under a film of grain, in the emblem's indigo and lilac. In front:
   the emblem itself at the size of a room, in CSS 3D: the torus turns on
   its vertical axis, two orbits tilt back into perspective and carry their
   beads round (passing behind the torus and in front of it), the star
   breathes. `plain` keeps only the light, for covers that carry a drawing
   of their own. Decorative throughout: aria-hidden, no pointer events. */
export function Sphere({ className = '', plain = false }) {
  return (
    <div className={('atm ' + className).trim()} aria-hidden="true">
      <i className="atm-beam atm-beam--a" />
      <i className="atm-beam atm-beam--b" />
      <i className="atm-core" />
      {!plain && (
        <div className={('sph ' + className).trim()}>
          <div className="sph-stage">
            <i className="sph-halo" />
            <i className="sph-ring" />
            <div className="sph-torus"><i /><i /><i /></div>
            <div className="sph-orbit"><i className="sph-path" /><i className="sph-bead" /></div>
            <div className="sph-orbit sph-orbit--2"><i className="sph-path" /><i className="sph-bead" /></div>
            <svg className="sph-star" viewBox="0 0 40 40">
              <path d="M20 0 Q21 19 40 20 Q21 21 20 40 Q19 21 0 20 Q19 19 20 0Z" />
            </svg>
          </div>
          <i className="sph-grain" />
        </div>
      )}
      <i className="atm-grain" />
    </div>
  )
}
