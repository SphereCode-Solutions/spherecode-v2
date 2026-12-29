import { BOOKING_URL } from '@/config/site'
import { PAGES } from '@/config/pages'

export const BASE = import.meta.env.BASE_URL
/* a screenshot's srcset: each shot-*.jpg in public/images has a 960px copy
   (shot-*-960.jpg) beside the full one, so a card on a phone or a normal
   screen downloads the small one and only a sharp screen takes the full */
export const shotSet = (src, w) => `${BASE}images/${src.replace(/\.jpg$/, '-960.jpg')} 960w, ${BASE}images/${src} ${w}w`
export const href = (k) => BASE + (PAGES[k].slug ? PAGES[k].slug + '/' : '')

/* One source of truth: src/config/site.js. While BOOKING_URL is empty every
   "Book a call" falls back to the contact page, so no button on the site can
   point at a dead URL. */
export const bookHref = () => BOOKING_URL || href('contact')
export const bookAttrs = () => (BOOKING_URL ? { target: '_blank', rel: 'noopener' } : {})
