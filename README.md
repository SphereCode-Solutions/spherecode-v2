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
    layout/             Page, Clock; header/ (bar, menus); footer/ (deck, arch)
    sections/           the editorial kit pages are built from (Sec, Ledger,
                        CostTable, Faq, SectionNav, Calc, ...) and rail/HScroll
    brand/              Emblem, SiteLogo, Sphere, BrandLogos (generated)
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

The horizontal rails (`src/components/sections/rail/HScroll.jsx`, used on the home and software
pages) follow the same rule. By default a rail is a native swipe scroller with
snap points. On a desktop with a fine pointer and motion allowed, the section
pins and vertical scroll moves the row sideways, one pixel for one pixel.
Keyboard focus scrolls the page so the focused card is on screen.

Covers are lit Averlo's way: one long, slowly drifting beam of light in the
emblem's indigo, under film grain, with the emblem itself in CSS 3D in front
of it: the star, the turning torus and two orbits carrying their beads
(`src/components/brand/Sphere.jsx`). Ecommerce and Software pass `plain` and keep only
the light, because their covers carry drawings of their own. On the way
into the footer, Averlo's arch (`src/components/layout/footer/FootArch.jsx`, ported from how their page
draws it): a small canvas sticky at the top of the footer paints a soft
bell-shaped arch of lilac and indigo that rises with the scroll, pins, climbs
off the top and fades to uncover the footer. It trails the scroll slightly,
so it flows on for a moment after the wheel stops, and runs back down the
same way. Images (and the drawn figures that stand in for one) reveal with a
slow diagonal sweep led by a white and lilac blade, settling from a zoom
and tilt; it follows the scroll both ways, and in a pinned rail the cards
open one after another once the rail has locked (`src/motion/scrub.js`). In the rails, cards ride a diagonal,
tilt and turn in depth as they cross the screen, and the row leans with the
speed of the scroll (`HScroll.jsx`). The footer's `Deck` stacks the real
work screenshots as cards: the front card lifts off and goes to the back
every few seconds, the deck leans toward the pointer, and it pauses on hover
and on its own button.

The header and footer follow Averlo's patterns, rebuilt in SphereCode's own
colours. The header is a row of equal glass tiles: Services and Contact
open stacks of cards, and two live clocks show the Islamabad desk's time and
the visitor's own. The footer is one screen of night that starts below the
fixed bar. `useFx()` also runs the loader (set up in `index.html`), smooth
wheel scrolling, the heading mask reveals, the eyebrow decode, the picture
wipes. All of it is skipped under reduced motion.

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

Image licences and attributions: `CREDITS.md`.
