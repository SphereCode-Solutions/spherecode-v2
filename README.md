# SphereCode Solutions — website

The company site for SphereCode Solutions: outsourced customer support for
ecommerce brands and property management companies, and the software several
of those clients run on. React 18 and Vite 5, built to static HTML, one file
per URL.

```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # static output in dist/
npm run preview      # serve dist/ locally
npm run lint         # ESLint (React, hooks)
```

## Repository and deployment

The repository is `SphereCode-Solutions/spherecode-v2` on GitHub, and `main`
is what goes live:

- **Netlify** builds `main` on every push and serves spherecode.dev
  (`netlify.toml`).
- **GitHub Pages** also builds `main` (`.github/workflows/deploy.yml`), under
  the `/spherecode-v2/` base path.

Work happens on a branch and reaches `main` through a pull request, so
merging is the moment a change is published.

## Pages

| Route | |
| --- | --- |
| `/` | Home |
| `/ecommerce/` | Ecommerce and Shopify support, including the AI + people offer |
| `/property-management/` | Property management support: after-hours and overflow |
| `/software/` | Software development: what we build and what we shipped |
| `/work/` | The client accounts we run |
| `/pilot/` | The paid pilot week |
| `/about/`, `/contact/` | |
| `/privacy/`, `/terms/` | Legal — **not yet reviewed by a lawyer** |

Retired URLs (virtual assistants, AI content, BPO, careers, the blog) 301 to
the homepage, `/web` to `/software/` and `/ecommerce-customer-care` to
`/ecommerce/`; see `public/_redirects`. Dependencies are react and react-dom
only.

`npm run build` runs `scripts/gen-pages.mjs` first, which writes one HTML file
per route with its own title, description, canonical, Open Graph tags and
JSON-LD, plus `sitemap.xml` and `robots.txt`. Page metadata lives in one place,
`src/config/pages.js`; the company's facts (email, phone, offices, clients,
social links, booking link) in `src/config/site.js`.

## Project structure

```
index.html              the home page and the template for every other page
scripts/
  gen-pages.mjs         writes one HTML file per route, the sitemap and robots.txt
  gen-logos.mjs         turns the brand SVGs in public/marks/ into BrandLogos.jsx
src/
  main.jsx              entry: mounts <App/> and loads the stylesheet
  app/App.jsx           picks the page for the URL (each page is its own chunk)
  config/
    site.js             company facts, booking link, form endpoint
    pages.js            per-page slug, title, description, h1 (also used at build)
  data/*.json           page content and figures; `_` keys are editors' notes,
                        stripped from the build by vite.config.js
  pages/                one component per route
  components/
    layout/             Page, Clock; header/ (bar, menus); footer/ (sign-off, arch)
    sections/           the editorial kit pages are built from (Sec, Ledger,
                        CostTable, Faq, SectionNav, Calc, ...) and rail/HScroll
    brand/              Emblem, SiteLogo, Planet, BrandLogos (generated)
    figures/            drawn stand-ins for builds that cannot be screenshotted
    icons/              the inline SVG icon set
    motion/Reveal.jsx   the fade-in wrapper
  motion/               page-wide motion engine (useFx and what it starts)
  hooks/                useNow, useReducedMotion
  lib/                  links, number formatting, easing, time helpers
  styles/               the stylesheet, split in cascade order (see index.css)
```

Imports use the `@/` alias for `src/` (vite.config.js, jsconfig.json).

```bash
npm run logos        # regenerate src/components/brand/BrandLogos.jsx
```

## Rules the copy is held to

Deliberate. Breaking one needs a decision, not an edit.

- **No invented statistics, testimonials, client logos or case studies.** The
  dashboard panels carry made-up figures because they are a picture of an
  interface, not a measured result — so every place one appears is labelled
  "Example dashboard · illustrative numbers". Keep that label with the panel.
- **No pricing** until real numbers are agreed.
- **No country named as a target market.** Pakistan appears once, in the
  ecommerce FAQ, because that is where the team is — not who it sells to.
- **AI** or **AI agent**, never "chatbot". Never a claim that we built our own
  model: the FAQ says the opposite outright. No resolution-rate promise.
- Property management is a people service. It has no AI offer.

## Animation

Every animated element settles into its **CSS default**, and JavaScript opts it
*into* the animation once it knows frames are coming and motion is wanted. A
stalled observer, a script error or `prefers-reduced-motion` therefore leaves
content visible rather than stranded. If you add motion, follow the same shape —
the reverse has broken this page twice.

The rails (`src/components/sections/rail/HScroll.jsx`, twice on the home page and
once on the software page) are the same horizon with something to carry. The
section pins, an arch of light climbs from the bottom edge, and the heading and
cards pass over it as one row at one constant speed. Do not add a rest or a
snap per card: it makes scrolling feel stuck. `tone` says which side is night
(`dusk`, `dawn`), `leave` whether the arch goes on up (`rise`) or back down
(`sink`). On the home page the first rail ends in the night the second begins
in. The light is a small canvas (`rail/horizon.js`, which shares the footer's
colours). It is a function of the scroll position, so it runs the same in
reverse. By default, and under reduced motion, a rail is a native swipe
scroller with snap points. Keyboard focus takes the page to the focused card,
and the names under the horizon jump to theirs.

The home cover is type on open ground over a ring of tiles
(`src/components/sections/hero/`): a cylinder in CSS 3D seen from inside,
which drifts slowly, can be dragged, and has a pause button. What hangs on it
is listed in `ringTiles.jsx`, and every figure there is already stated
elsewhere on the site. Its geometry is a few variables at the top of
`src/styles/12-hero-ring.css`. Work, Pilot, About and Contact carry the
sphere itself, lit from behind (`src/components/brand/Planet.jsx`); the other
covers have drawings of their own. The Work page lays each client's panel over
the last (`sections/ClientStack.jsx`, `position: sticky`). The way
into the footer (`src/components/layout/footer/FootArch.jsx`) is the same lit edge,
drawn in CSS as part of the page: nothing is laid over the content and nothing
trails the scroll. The bead rides the edge and the name rises at the end by
`animation-timeline: view()`; browsers without it show both in place. The strip
stands on the colour the page ends in: `--ground`, or white for the pages listed
in `PAPER` in `Footer.jsx`. Pictures settle from a slight zoom as they come into view
(`src/motion/scrub.js`). 

The bar (`layout/header/`) floats over the page and takes the time of day behind
it: paper by day, glass by night. Dark ground that scrolls past is marked
`data-night`; the rails set that attribute themselves as
their light crosses the bar (`useNight.js`). Mark any new dark section the same
way. The emblem's bead marks the current page and travels to the link being
pointed at. Phones get one row and a full-screen sheet (`Sheet.jsx`).

What depends on a screen's height, on touch or on an older browser is in
`src/styles/16-devices.css`. A rail only pins if a card fits at 86% of its size
or more (`FITS` in `HScroll.jsx`); otherwise, as on a phone on its side, it is
the plain swipe row.

The footer is one screen of night under the arch: the page's closing line, the
index, and the name going down behind the lit edge of the sphere. Both are
styled in `src/styles/15-frame.css`.

Between pages, and on arrival, the same horizon does the work: night climbs the
screen behind the lit edge, the emblem waits in it with its bead going round,
and the next page is what the light uncovers. Its look is inline in
`index.html`, its timing in `src/motion/cover.js`; the two must agree. After 3
seconds it opens onto the skeleton rather than hold anyone up. Pages other than
home are written from `index.html`, so run `npm run build` after changing it to
see the change on them in development.

`public/videos/` holds each film as `<name>.mp4` (H.264, `moov` atom first, so it
starts before it has all arrived) with its still, `<name>.jpg`.
`sections/Clip.jsx` plays them: silent and only while on screen, with Pause and
Sound buttons, and as a still with a Play button under reduced motion or data
saving. Nothing but the still loads until then, and the service worker leaves
them alone. `leads` is on the home page (`sections/Leads.jsx`), `frontier-site` on
the Work page, in a panel the colour of the film's own navy.

`useFx()` also opens that cover, and runs smooth
wheel scrolling, the heading mask reveals and the picture
reveals. All of it is skipped under reduced motion.

Page-wide motion lives in `src/motion/` (`useFx.js` wires it up): the reveals,
the cursor spotlight on cards, the parallax and the smooth wheel. Every moving rule in the
stylesheet hangs off `html.fx`, which is only set when motion is allowed, so
reduced motion leaves a finished, still page. The colours all come from the
emblem; the tokens at the top of `src/styles/01-foundation.css` list them.

## Before any of this goes live

- [ ] `BOOKING_URL` in `src/config/site.js` is empty, so every "Book a call" falls back to
      the contact page.
- [ ] Real photographs for the team and office placeholders.
- [ ] Written agreement from FAHHM, Surkhab and Frontier Windows to be named.
- [ ] A lawyer on `/privacy/` and `/terms/`.
- [ ] Decide what happens to the blog: it is 301'd to the homepage today, which
      throws away whatever search traffic those posts had.

## Image credits

Stock photographs are from Unsplash, under the
[Unsplash License](https://unsplash.com/license), which allows free commercial
use without attribution. They are credited anyway, and `/terms/` says they
are, so keep this list up to date. They show an industry, never people
presented as our staff, and never another company's branding.

| File in `public/images/` | Subject | Photographer |
| --- | --- | --- |
| `ecommerce.jpg` | Cardboard parcels with blue tape | [Rohit Choudhari](https://unsplash.com/photos/a-large-pile-of-brown-cardboard-boxes-with-blue-tape-qO2ztAz5g7A) |
| `ecommerce-wide.jpg` | Open cardboard boxes | [Luke Heibert](https://unsplash.com/photos/a-lot-of-brown-boxes-that-are-open-gthSas4oYC0) |
| `property.jpg` | Apartment building at dusk | [Tobias Wilden](https://unsplash.com/photos/apartment-building-reflecting-pink-sky-4453DIQWtsQ) |
| `property-wide.jpg` | Key in a door | [Dima Solomin](https://unsplash.com/photos/a-close-up-of-a-key-on-a-door-LkoDqb5E3zg) |

`ring/*.jpg` are 520 x 720 crops of these, of `property-night@2x.jpg` and of the
`shot-*` screenshots. `og.png` is rendered from `scripts/og.html`, and
`favicon-256.png` is the SphereCode mark. The typeface is Inter Tight (SIL Open
Font License 1.1, via Google Fonts).

Photographs of the team and the office have to be real ones: stock people would
undo the point of showing them.
