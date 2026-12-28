# SphereCode v2 — sandbox

A duplicate of the live SphereCode v2 project, kept apart from it so the site
can be rebuilt without any risk to what is deployed.

**This repository has no git remote.** Nothing in here can reach the
repository that builds spherecode.dev, however hard anyone tries to push it.
Adding a remote is the only way to change that, and it should be a deliberate
decision rather than an accident.

```bash
npm install          # or: ln -s ../SphereCode-v2/node_modules node_modules
npm run dev          # http://localhost:5173
npm run build        # static output in dist/
npm run preview
```

## History

Two commits, on purpose, so the change is readable as a diff:

| | |
| --- | --- |
| **1. Snapshot of the live site** | v2 exactly as it stood — three divisions: web and mobile, BPO, virtual assistants, plus the blog, careers and AI-content pages. |
| **2. The support-only rebuild** | What the site becomes: one service, two industries. |

`git diff HEAD~1 HEAD` is the whole change.

## What the rebuild does

One service — outsourced customer support — sold to two industries.

| Route | |
| --- | --- |
| `/` | Home |
| `/ecommerce/` | Ecommerce and Shopify, including the AI + people offer |
| `/property-management/` | After-hours and overflow line |
| `/pilot/` | The paid pilot week |
| `/about/`, `/contact/` | |
| `/privacy/`, `/terms/` | Legal — **not yet reviewed by a lawyer** |

Web and mobile development, virtual assistants, AI content, careers and the
blog are gone. `public/_redirects` 301s every one of those URLs so no existing
link breaks, and `/ecommerce-customer-care` points at `/ecommerce/`.

Three.js and the three `@react-three/*` packages are gone with them —
dependencies are now react and react-dom only.

`npm run build` runs `scripts/gen-pages.mjs` first, which writes one HTML file
per route with its own title, description, canonical, Open Graph tags and
JSON-LD, plus `sitemap.xml` and `robots.txt`. Page metadata lives in one place,
`src/seo.js`.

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
- Property management is a people service. It has no AI offer, which is why
  `<Hero>` only splits answers between AI and the team on pages that pass
  `aiSplit`.

## Animation

Every animated element settles into its **CSS default**, and JavaScript opts it
*into* the animation once it knows frames are coming and motion is wanted. A
stalled observer, a script error or `prefers-reduced-motion` therefore leaves
content visible rather than stranded. If you add motion, follow the same shape —
the reverse has broken this page twice.

The horizontal rails (`src/ui/HScroll.jsx`, used on the home and software
pages) follow the same rule. By default a rail is a native swipe scroller with
snap points. On a desktop with a fine pointer and motion allowed, the section
pins and vertical scroll moves the row sideways, one pixel for one pixel.
Keyboard focus scrolls the page so the focused card is on screen.

Covers are lit Averlo's way: one long, slowly drifting beam of light in the
emblem's indigo, under film grain, with the emblem itself in CSS 3D in front
of it: the star, the turning torus and two orbits carrying their beads
(`Sphere` in `Fx.jsx`). Ecommerce and Software pass `plain` and keep only
the light, because their covers carry drawings of their own. On the way
into the footer, Averlo's arch (`FootArch`, ported from how their page
draws it): a small canvas sticky at the top of the footer paints a soft
bell-shaped arch of lilac and indigo that rises with the scroll, pins, climbs
off the top and fades to uncover the footer. It trails the scroll slightly,
so it flows on for a moment after the wheel stops, and runs back down the
same way. Images (and the drawn figures that stand in for one) reveal with a
slow diagonal sweep led by a white and lilac blade, settling from a zoom
and tilt; it follows the scroll both ways, and in a pinned rail the cards
open one after another once the rail has locked (`scrub` in `Fx.jsx`). In the rails, cards ride a diagonal,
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
wipes and the cue: the device's own pointer, with a small one-word card on a
hairline that trails it and names the section or card underneath (the words
are in `CUE_CARDS` and `CUE_IDS` in `Fx.jsx`; any element can set its own
with `data-cue`). All of it is skipped under reduced motion.

Brand motion lives in `src/ui/Fx.jsx`: the 3D sphere behind every cover, the
cursor spotlight on cards and the parallax. Every moving rule in the
stylesheet hangs off `html.fx`, which is only set when motion is allowed, so
reduced motion leaves a finished, still page. The colours all come from the
emblem; the tokens at the top of `src/styles.css` list them.

## Before any of this goes live

- [ ] `CALENDLY` in `src/seo.js` is empty, so every "Book a call" falls back to
      the contact page.
- [ ] Real photographs for the team and office placeholders.
- [ ] Written agreement from FAHHM, Surkhab and Frontier Windows to be named.
- [ ] A lawyer on `/privacy/` and `/terms/`.
- [ ] Decide what happens to the blog: it is 301'd to the homepage today, which
      throws away whatever search traffic those posts had.

Image licences and attributions: `CREDITS.md`.
