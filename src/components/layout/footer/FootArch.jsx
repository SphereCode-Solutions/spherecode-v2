/* The way into the footer: the lit edge of the sphere, with the page's day
   above it and the footer's night under it.

   It is part of the page, not laid over it. It scrolls in like anything else,
   so it can never lag, stick, or cover what is being read, and it needs no
   script. Where the browser can tie an animation to the scroll, the emblem's
   bead rides along the edge as it passes, and at the very end the name comes
   up from behind the second horizon (styles/15-frame.css). Elsewhere, and
   under reduced motion, both are simply in place. */
export function FootArch() {
  return (
    <div className="ft-rise" aria-hidden="true">
      <i className="ft-dome" />
      <i className="ft-orbit"><i /></i>
    </div>
  )
}
