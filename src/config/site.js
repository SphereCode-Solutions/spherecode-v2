/* =====================================================================
   Site facts — one source of truth.

   Read at runtime by the React pages and at build time by
   scripts/gen-pages.mjs, which writes each page's <head>, structured data
   and sitemap entry. Change a line here and the page and its metadata
   move together.

   Copy rules in force: no invented statistics, clients or testimonials;
   no pricing; no country or region named anywhere.
   Titles ~60 characters, descriptions ~155.
   ===================================================================== */

export const SITE = 'https://spherecode.dev'
export const BRAND = 'SphereCode Solutions'
export const EMAIL = 'contact@spherecode.dev'
export const PHONE = '+92 325 0827062'
export const OFFICES = [
  { city: 'Islamabad', lines: ['Office No. 17, Crown Plaza', 'F-11 Markaz'] },
]

/* Real customer-care clients, named with their permission.
   Names only — no logos, no invented quotes, no claimed results. */
export const CLIENTS = [
  { name: 'FAHHM', url: 'https://fahhm.co' },
  { name: 'Surkhab', url: 'https://surkhab.store' },
  { name: 'Frontier Windows', url: 'https://frontierwindows.co.uk' },
]

/* ---- SOCIAL ----------------------------------------------------------
   The one place these live. The footer renders them and gen-pages.mjs puts
   the same list into every page's organisation JSON-LD as `sameAs`, so a
   profile that moves is corrected once here rather than in three files.
   Facebook's canonical URL is used rather than the profile.php form, which
   only 301s to it. --------------------------------------------------- */
export const SOCIAL = [
  { key: 'instagram', name: 'Instagram', url: 'https://www.instagram.com/spherecode_/' },
  { key: 'linkedin', name: 'LinkedIn', url: 'https://www.linkedin.com/company/spherecode-solutions/' },
  { key: 'facebook', name: 'Facebook', url: 'https://www.facebook.com/people/SphereCode-Solutions/61594862801595/' },
]

/* =====================================================================
   The booking link.

   Paste the real URL between the quotes of BOOKING_URL and every "Book a call" and
   "Book a 15-minute call" on the site — nav, hero, final CTA, contact page
   — points at it. Nothing else needs changing.

   While it is empty, every one of those buttons falls back to /contact/,
   so no button on the site can point at a dead URL.
   ===================================================================== */
export const BOOKING_URL = ''

/* Where the contact and pilot forms post (Formspree). */
export const FORM_ENDPOINT = 'https://formspree.io/f/xjglrypl'
