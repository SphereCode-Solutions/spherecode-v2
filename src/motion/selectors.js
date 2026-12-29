/* Cards that carry the cursor spotlight. One selector list rather than an
   attribute sprinkled through every page, so a new card type opts in here. */
export const SPOT = [
  '.hs-card', '.hm-card', '.wkr', '.sw-panel', '.pm-card', '.va-grid li', '.ec-row',
  '.stk-row', '.pm-journey', '.cmp', '.ct-card', '.pf', '.faq-i', '.ec-layer', '.wall',
  '.pm-figure', '.lg-card',
].join(',')

/* Averlo's motion vocabulary, rebuilt here. One curve does almost all of it:
   cubic-bezier(.2,.8,.21,1), in --out in the stylesheet. */
export const MASK = '.pm-h, .work-h, .pm-cta-h, .hs-h, .wk-h1, .pm-h1, .ec-sub, .pm-figure-t, .ft-motto'
/* pictures, and the drawn figures that stand in for one where there is no
   screenshot (a rail's first card is one), so every card reveals */
export const WIPE = '.hs-face img, .hs-face .sw-fig, .pm-cover, .sw-shot img, main figure img, .wkr img, .ab-photo img'
export const CODE = '.eyebrow, .hs-tag'

/* The looping motion (the sphere's rings, the beams, the grain, the client
   strip, the footer glow) only runs while it is on screen or about to be:
   off screen it is paused, so a long page is not animating a dozen layers
   nobody can see. */
export const LOOPS = '.atm, .sph, .strip, .ft'
