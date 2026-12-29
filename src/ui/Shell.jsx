import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { BRAND, EMAIL, PHONE, OFFICES, SOCIAL, PAGES, CLIENTS } from '../seo.js'
import { BOOKING_URL } from '../config.js'
import { IArrow, IChevron, IBox, IKey, IClock, IChat, IMail, IPhone, IWrench, IRocket,
         ISpark, IChart, IUsers, IInstagram, ILinkedIn, IFacebook } from './Icons.jsx'
import { useFx, FootArch } from './Fx.jsx'

export const BASE = import.meta.env.BASE_URL
/* a screenshot's srcset: each shot-*.jpg in public/images has a 960px copy
   (shot-*-960.jpg) beside the full one, so a card on a phone or a normal
   screen downloads the small one and only a sharp screen takes the full */
export const shotSet = (src, w) => `${BASE}images/${src.replace(/\.jpg$/, '-960.jpg')} 960w, ${BASE}images/${src} ${w}w`
export const href = (k) => BASE + (PAGES[k].slug ? PAGES[k].slug + '/' : '')

/* One source of truth: src/config.js. While BOOKING_URL is empty every
   "Book a call" falls back to the contact page, so no button on the site can
   point at a dead URL. */
export const bookHref = () => BOOKING_URL || href('contact')
export const bookAttrs = () => (BOOKING_URL ? { target: '_blank', rel: 'noopener' } : {})

/* One accent per industry. Page() writes it to <html data-acc>, which is where
   the stylesheet reads --acc-rgb from — so a whole page re-skins in one line. */
const ACCENTS = { ecommerce: 'ecommerce', property: 'property' }

/* ------------------------------------------------------------------- mark */
/* The real SphereCode emblem, redrawn as vector so it stays crisp at 31px and
   can take the page's own background in its knockout halo. Every figure is
   measured off public/images/spherecode-logo.png rather than eyeballed:
   the ring, the vertical torus, the orbit it is threaded through, the
   four-point star and the bead riding the orbit. The wordmark stays live text
   — it has to match the nav's own font and invert with it, which a flat image
   cannot do, and it keeps the name selectable and searchable. */
export function Emblem({ className = 'logo-mark' }) {
  /* several instances render on one page (bar, menus, footer) and an SVG
     gradient is addressed by id, so the ids have to be per-instance or the
     document carries duplicates. */
  const uid = useId().replace(/:/g, '')
  const g = (n) => `sc-${uid}-${n}`
  const cls = className
  const [still, setStill] = useState(true)
  useEffect(() => { setStill(window.matchMedia('(prefers-reduced-motion:reduce)').matches) }, [])
  return (
    <span className={cls + ' emb'} aria-hidden="true">
    <svg viewBox="0 0 64 64" focusable="false">
      <defs>
        <linearGradient id={g('r')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#5576F9" />
          <stop offset=".5" stopColor="#A66BDF" />
          <stop offset="1" stopColor="#FF69C3" />
        </linearGradient>
        <linearGradient id={g('t')} x1=".2" y1="0" x2=".8" y2="1">
          <stop offset="0" stopColor="#D7AEEA" />
          <stop offset=".45" stopColor="#7FD6E6" />
          <stop offset="1" stopColor="#5B33B4" />
        </linearGradient>
        <linearGradient id={g('o')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#79C8B2" />
          <stop offset=".55" stopColor="#B9B2EE" />
          <stop offset="1" stopColor="#7367D4" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="30" fill="none"
              stroke={`url(#${g('r')})`} strokeWidth="1.17" />
      {/* the torus is a donut, not a stroke: its inner void sits left of the
          outer one, which is what gives the right wall its weight */}
      <path d="M32.78 8.16a6.48 23.06 0 1 0 .01 0z M32 12.31a4.66 18.65 0 1 1 -.01 0z"
            fillRule="evenodd" fill={`url(#${g('t')})`} />
      <ellipse cx="32.78" cy="31.61" rx="23.32" ry="3.89" fill="none"
               stroke={`url(#${g('o')})`} strokeWidth="1.68" />
      {/* star and bead sit in front, so they carry a hairline of whatever is
          behind the logo — on paper, on the dark band, over the cover photo */}
      <path d="M22.41 21.25 Q22.96 29.38 31.21 29.93 Q22.96 30.48 22.41 38.61
               Q21.86 30.48 11.31 29.93 Q21.86 29.38 22.41 21.25Z"
            fill="#5B46E8" stroke="var(--logo-bg,#FAF9F6)" strokeWidth="1.1"
            paintOrder="stroke" />
      {/* the bead rides the orbit, which is what the drawing always
          implied. Rendered still when reduced motion is asked for. */}
      {still && <circle cx="15.16" cy="34.07" r="2.53" fill="#CFC6F2"
                        stroke="var(--logo-bg,#FAF9F6)" strokeWidth="1.1" paintOrder="stroke" />}
    </svg>
    {/* Moving, the bead is a dot over the drawing rather than part of it: an
        SVG shape that moves (by animateMotion or by CSS) makes the browser
        lay out the whole page every frame, on every page, for as long as it
        is open. A dot moved by transform is the graphics card's alone.
        (emb-orbit is the size of the emblem, so its translate is in emblem
        widths; see logoBead in styles.css.) */}
    {!still && <i className="emb-orbit"><i className="emb-bead" /></i>}
    </span>
  )
}

export function Logo({ className = '' }) {
  return (
    <a className={('logo ' + className).trim()} href={BASE} aria-label={`${BRAND} — home`}>
      <Emblem />
      <span className="logo-txt">
        <b>SphereCode</b>
        <span>Solutions</span>
      </span>
    </a>
  )
}

/* ------------------------------------------------------------------ reveal */
export function Reveal({ as: Tag = 'div', className = '', delay = 0, bare = false,
                         style, children, ...rest }) {
  const el = useRef(null)
  // The settled state is the CSS default. We opt an element INTO the animation
  // only once we know JS runs and motion is wanted, so a stalled observer,
  // a script error or reduced-motion can never strand content invisible.
  useLayoutEffect(() => {
    const n = el.current
    if (!n || !('IntersectionObserver' in window)) return
    if (window.matchMedia('(prefers-reduced-motion:reduce)').matches) return
    n.classList.add('pre')
    const show = () => n.classList.add('in')
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) { show(); io.unobserve(e.target) } }),
      { threshold: 0, rootMargin: '0px 0px -8% 0px' })
    io.observe(n)
    const t = setTimeout(show, 4000)          // last resort: never leave it hidden
    return () => { clearTimeout(t); io.disconnect() }
  }, [])
  // `bare` keeps the pre/in state machine but skips the .rv fade, for things
  // that animate some other way — the chain's connector draws instead.
  const cls = ((bare ? '' : 'rv ') + className).trim()
  const st = delay ? { ...style, '--d': `${delay}ms` } : style
  return <Tag ref={el} className={cls} style={st} {...rest}>{children}</Tag>
}

/* ------------------------------------------------------------------- header
   Built on Averlo's bar, in SphereCode's own colours:
     - no slab: the logo, a row of equal tiles, and on the right a square
       action tile and two live clocks, all standing on the page itself
     - at the top of a cover it is transparent; once the page moves it
       becomes frosted night glass with a hairline under it. It never hides.
     - every tile is a quiet glass chip. On hover it turns the emblem's haze
       and an icon slides in at its left, pushing the label over
     - Services and Contact open a stack of cards that drop in one after
       another; Contact is the inverted tile, because it is the one action
     - on load, every item rises into place left to right
   Without JS it is a plain row of links; the stacks open on focus too. */

const SERVICES = [
  ['ecommerce', IBox, 'Ecommerce & Shopify', 'Orders, returns and every channel, in your name'],
  ['property', IKey, 'Property management', 'Leasing, after-hours calls and maintenance triage'],
  ['software', IWrench, 'Software development', 'The systems several of our clients run on'],
  ['pilot', IRocket, 'Pilot week', 'One real queue, five days, reported daily'],
]
/* what each industry desk answers: the copy of the original menus. The
   last field is the section of that industry's page that covers it, so
   each row opens there rather than at the top of the page, and the rows
   run in the order the sections do */
const MENUS = [
  { key: 'ecommerce', label: 'Ecommerce & Shopify', head: 'What we answer for stores', items: [
    [IClock, 'Peak and overflow cover', 'Sales, launches and the week before a holiday', 'hours'],
    [IChat, 'Every channel', 'Email, live chat, Instagram and Facebook DMs, WhatsApp, phone', 'stack'],
    [IBox, 'Order and delivery questions', 'Where is it, when does it land, why has it not moved', 'handle'],
    [IChat, 'Returns and exchanges', 'Handled to your policy, not improvised', 'hard'],
  ] },
  { key: 'property', label: 'Property management', head: 'What we answer for property teams', items: [
    [IClock, 'After-hours line', 'Nights, weekends and holidays, with no voicemail', 'problem'],
    [IBox, 'Logged in your software', 'Every call written up in your PMS before morning', 'software'],
    [IChat, 'Maintenance triage', 'Emergency or not \u2014 decided against your rules, then dispatched', 'get'],
    [IKey, 'Leasing inquiries', 'Captured, qualified and booked into your calendar', 'journey'],
  ] },
]

/* the time now, refreshed every few seconds; null until mounted so the
   page never ships a stale time */
function useNow(every = 5000) {
  const [now, setNow] = useState(null)
  useEffect(() => {
    const t = () => setNow(new Date())
    t()
    const id = setInterval(t, every)
    return () => clearInterval(id)
  }, [every])
  return now
}
const hm = (now, tz) => {
  if (!now) return ['--', '--']
  const o = { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }
  if (tz) o.timeZone = tz
  const parts = new Intl.DateTimeFormat('en-GB', o).formatToParts(now)
  return [parts.find((x) => x.type === 'hour').value, parts.find((x) => x.type === 'minute').value]
}
/* "Islamabad desk" is where the team sits; "Your time" is the visitor's own
   clock. Between them they say the one thing the company sells: someone is
   at the desk whatever your clock reads. */
export function Clock({ label, tz, now }) {
  const [h, m] = hm(now, tz)
  return (
    <span className="clk mono">
      <span className="clk-l">{label}</span>
      <span className="clk-t">{h}<i>:</i>{m}</span>
    </span>
  )
}

/* a tile that opens a stack of cards: on hover where there is hover, on
   focus, and on tap. A link tile's first tap on touch opens the stack and
   the second follows the link, so a touch user can reach both. */
function Drop({ label, Icon, to, invert, wide, current, keys = [], i, children }) {
  const [open, setOpen] = useState(false)
  const wrap = useRef(null)
  useEffect(() => {
    if (!open) return
    const away = (e) => { if (wrap.current && !wrap.current.contains(e.target)) setOpen(false) }
    const esc = (e) => { if (e.key === 'Escape') setOpen(false) }
    /* the stack belongs to the spot it opened on: moving the page shuts it */
    const y0 = window.scrollY
    const moved = () => { if (Math.abs(window.scrollY - y0) > 40) setOpen(false) }
    document.addEventListener('pointerdown', away)
    document.addEventListener('keydown', esc)
    window.addEventListener('scroll', moved, { passive: true })
    return () => {
      document.removeEventListener('pointerdown', away)
      document.removeEventListener('keydown', esc)
      window.removeEventListener('scroll', moved)
    }
  }, [open])
  const hover = () => window.matchMedia('(hover: hover)').matches
  /* a tap focuses the tile (which opens it) before the click lands, so
     whether it was already open is read at pointer-down, not at click */
  const was = useRef(false)
  const down = () => { was.current = open }
  const tap = (e) => {
    const before = e.detail === 0 ? open : was.current     // detail 0: keyboard
    if (!to) { e.preventDefault(); if (e.detail === 0 || !hover()) setOpen(!before); return }
    if (!before && !hover()) { e.preventDefault(); setOpen(true) }
  }
  const Tag = to ? 'a' : 'button'
  const here = keys.includes(current) || undefined
  return (
    <div className="hd-drop hd-i" ref={wrap} data-open={open || undefined} style={{ '--i': i }}
         onMouseEnter={() => hover() && setOpen(true)} onMouseLeave={() => hover() && setOpen(false)}
         onFocus={() => setOpen(true)}
         onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false) }}>
      <Tag className={'tile' + (invert ? ' tile--inv' : '')} {...(to ? { href: to } : { type: 'button' })}
           onPointerDown={down} onClick={tap} aria-expanded={open} data-here={here}
           aria-current={to && here ? 'page' : undefined}>
        <Icon size={15} />{label}
        <IChevron />
      </Tag>
      <div className={'stk' + (wide ? ' stk--wide' : '')} role="group" aria-label={label}>{children}</div>
    </div>
  )
}

export function Header({ current }) {
  const [scrolled, setScrolled] = useState(false)
  const bar = useRef(null)
  const now = useNow()

  /* covers reach up behind the bar; its height changes between breakpoints
     and once the page moves, so it is measured rather than assumed */
  useEffect(() => {
    const el = bar.current
    if (!el) return
    const measure = () => document.documentElement.style
      .setProperty('--navh', Math.round(el.getBoundingClientRect().height) + 'px')
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    let raf = 0
    const read = () => { raf = 0; setScrolled(window.scrollY > 8) }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(read) }
    read()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => { window.removeEventListener('scroll', onScroll); if (raf) cancelAnimationFrame(raf) }
  }, [])

  const tile = (k, label, Icon, i) => (
    <a className="tile hd-i" href={href(k)} style={{ '--i': i }}
       aria-current={current === k ? 'page' : undefined}>
      <Icon size={15} />{label}
    </a>
  )

  return (
    <header ref={bar} className={'hd' + (scrolled ? ' is-scrolled' : '')}>
      <span className="hd-i hd-logo" style={{ '--i': 0 }}><Logo /></span>

      <nav className="hd-nav" aria-label="Main">
        <Drop label="Services" Icon={ISpark} i={1} current={current} wide
              keys={SERVICES.map((x) => x[0])}>
          <div className="stk-grid">
            {MENUS.map((m, r) => (
              <div key={m.key} className="stk-c stk-panel" style={{ '--r': r }}>
                <a className="stk-h" href={href(m.key)} aria-current={current === m.key ? 'page' : undefined}>
                  <span className="mono">{m.head}</span>
                  <b>{m.label} <IArrow size={14} /></b>
                </a>
                {m.items.map(([Icon, t, b, at]) => (
                  <a key={t} className="stk-row" href={href(m.key) + (at ? '#' + at : '')}>
                    <span className="stk-ico"><Icon size={17} /></span>
                    <span><b>{t}</b><span>{b}</span></span>
                  </a>
                ))}
              </div>
            ))}
          </div>
          <div className="stk-c stk-panel stk-panel--row" style={{ '--r': 2 }}>
            {SERVICES.slice(2).map(([k, Icon, t, b]) => (
              <a key={k} className="stk-row" href={href(k)}
                 aria-current={current === k ? 'page' : undefined}>
                <span className="stk-ico"><Icon size={17} /></span>
                <span><b>{t}</b><span>{b}</span></span>
              </a>
            ))}
          </div>
        </Drop>
        {tile('work', 'Work', IChart, 2)}
        {tile('about', 'About', IUsers, 3)}
        <Drop label="Contact" Icon={IChat} to={href('contact')} invert i={4} current={current}
              keys={['contact']}>
          <div className="stk-c stk-panel" style={{ '--r': 0 }}>
            <a className="stk-row" href={`mailto:${EMAIL}`}>
              <span className="stk-ico"><IMail size={17} /></span>
              <span><small className="mono">Email</small><b>{EMAIL}</b></span>
            </a>
            <a className="stk-row" href={`tel:${PHONE.replace(/\s/g, '')}`}>
              <span className="stk-ico"><IPhone size={17} /></span>
              <span><small className="mono">Phone</small><b>{PHONE}</b></span>
            </a>
          </div>
          <a className="stk-c stk-pill" style={{ '--r': 1 }} href={bookHref()} {...bookAttrs()}>
            Book a 15-minute call <IArrow size={15} />
          </a>
          <a className="stk-c stk-panel stk-pilot" style={{ '--r': 2 }} href={href('pilot')}>
            <span className="mono">Pilot week</span>
            <b>One real queue, five days, reported daily — and you keep the playbook either way.</b>
            <span className="stk-pilot-go">See how it works <IArrow size={14} /></span>
          </a>
          <a className="stk-c stk-card" style={{ '--r': 3 }} href={href('contact')}>
            <span>Send a<br />message</span>
            <Emblem className="stk-orb" />
          </a>
        </Drop>
      </nav>

      <div className="hd-side">
        <a className="sq hd-i" style={{ '--i': 5 }} href={bookHref()} {...bookAttrs()}
           aria-label="Book a call">
          <IClock size={16} /><span className="sq-tip" aria-hidden="true">Book a call</span>
        </a>
        <span className="hd-clocks hd-i" style={{ '--i': 6 }} aria-hidden="true">
          <Clock label="Islamabad desk" tz="Asia/Karachi" now={now} />
          <Clock label="Your time" now={now} />
        </span>
      </div>
    </header>
  )
}

/* -------------------------------------------------------------- components */
/* The client names as a slow marquee: two copies of the row slide exactly
   -50%, so the loop is seamless at any width. Only the first copy is in the
   accessibility tree, and it pauses under the pointer so a name can be
   clicked without chasing it. Without motion it is a still, centred row. */
export function Strip({ label = 'Brands we answer for' }) {
  const row = (hide) => (
    <ul className="strip-row" aria-hidden={hide || undefined}>
      {[...CLIENTS, ...CLIENTS].map((c, i) => (
        <li key={c.name + i}>
          <a className="strip-n" href={c.url} target="_blank" rel="noopener"
             tabIndex={hide || i >= CLIENTS.length ? -1 : undefined}>{c.name}</a>
          <i className="strip-dot" aria-hidden="true" />
        </li>
      ))}
    </ul>
  )
  return (
    <div className="strip">
      <p className="strip-l mono">{label}</p>
      <div className="strip-view"><div className="strip-track">{row(false)}{row(true)}</div></div>
    </div>
  )
}

/* The kit this site started with — SecHead, Quad, CapGrid, Ticks, Steps,
   Carousel and CtaBand — lived here. Every page has since moved to the
   editorial system in Editorial.jsx, and about and contact were the last
   two holding these alive. Deleted rather than left dead: a component that
   nothing renders is a component nobody is checking.

   The CtaBand went with them, and with it the row of channel pills it
   opened on. Those name the channels we answer on for a client, which is a
   claim that belongs on the pages making it, not above every closing
   heading on the site. */

const SOCIAL_ICON = { instagram: IInstagram, linkedin: ILinkedIn, facebook: IFacebook }

/* ------------------------------------------------------------- the deck
   The work, as a deck of three cards in the footer: real screenshots of
   what we run and built. Every few seconds the front card lifts off the
   top, tips over and slides in at the back, and the deck steps forward.
   It leans toward the pointer, and when it first scrolls into view the
   cards are dealt into place one after another. It pauses under the
   pointer and on its own button, and is still under reduced motion. */
const DECK = [
  ['shot-surkhab.jpg', 1600, 956, 'Surkhab', 'A Shopify store we answer for, around the clock',
    'Surkhab\u2019s Shopify storefront: a seasonal sale banner over the shop navigation.'],
  ['shot-fahhm.jpg', 1600, 956, 'FAHHM', 'Their website, and SiteTrack behind it',
    'FAHHM\u2019s website: the firm\u2019s name over a line drawing of a building under a crane.'],
  ['shot-clinic.jpg', 1700, 1062, 'Clinic system', 'A clinic management system we built',
    'The clinic dashboard: today\u2019s visits, the live queue and a visit statistics chart, on demo data.'],
]
function Deck() {
  const n = DECK.length
  const [i, setI] = useState(0)
  const [prev, setPrev] = useState(-1)
  const [paused, setPaused] = useState(false)
  const [hover, setHover] = useState(false)
  const [still, setStill] = useState(true)
  useEffect(() => { setStill(window.matchMedia('(prefers-reduced-motion:reduce)').matches) }, [])
  const go = (j) => { setPrev(i); setI(j) }
  useEffect(() => {
    if (still || paused || hover) return
    const id = setTimeout(() => go((i + 1) % n), 4600)
    return () => clearTimeout(id)
  }, [i, still, paused, hover])
  const run = paused || hover || still ? 'paused' : 'running'
  return (
    <div className="deck" role="group" aria-roledescription="carousel" aria-label="Work we run and built"
         onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      <div className="deck-stage">
        {DECK.map(([src, w, h, name, line, alt], j) => {
          const k = (j - i + n) % n
          return (
            <figure key={src} className={'deck-c' + (j === prev && j !== i ? ' out' : '')}
                    data-k={k} style={{ '--k': k }} aria-hidden={k !== 0}>
              <img src={`${BASE}images/${src}`} srcSet={shotSet(src, w)} sizes="(max-width: 640px) 92vw, 400px"
                   width={w} height={h} alt={alt} loading="lazy" decoding="async" />
              <figcaption><b>{name}</b><span>{line}</span></figcaption>
            </figure>
          )
        })}
      </div>
      <div className="deck-bar">
        <div className="deck-dots">
          {DECK.map(([src, , , name], j) => (
            <button key={src} type="button" className={'deck-d mono' + (j === i ? ' on' : '')}
                    aria-label={`Show ${name}`} aria-pressed={j === i}
                    onClick={() => j !== i && go(j)} style={{ '--run': run }}>
              {String(j + 1).padStart(2, '0')}
            </button>
          ))}
        </div>
        <button type="button" className="deck-pp" onClick={() => setPaused((v) => !v)}
                aria-label={paused ? 'Play the cards' : 'Pause the cards'}>
          {paused
            ? <svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path d="M4 2.5v11l9-5.5z" fill="currentColor" /></svg>
            : <svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path d="M4 2.5h3v11H4zM9 2.5h3v11H9z" fill="currentColor" /></svg>}
        </button>
      </div>
      <a className="deck-go" href={href('work')}>See the accounts we run <IArrow size={16} /></a>
    </div>
  )
}

/* Built on Averlo's sign-off, in the emblem's colours. The arch overlay
   turns the page to night on the way in; then each page's own closing
   line, what the company is, the desk's clocks, the index, and the work. */
export function Footer({ current }) {
  const now = useNow(10000)
  const braid = current === 'ecommerce'
  return (
    <footer className="ft">
      <FootArch />
      <i className="ft-glow" aria-hidden="true" />
      <div className="ft-in">
        {/* the name, as a faint wordmark behind the footer; drawn as SVG and
            stretched to the content width with textLength, so it spans
            edge to edge at any size */}
        <div className="ft-mark" aria-hidden="true">
          <div className="wrap">
            <svg viewBox="0 0 1000 196" focusable="false">
              <defs>
                <linearGradient id="ft-mark-g" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#CFCAF4" stopOpacity=".16" />
                  <stop offset=".75" stopColor="#7367D4" stopOpacity=".07" />
                  <stop offset="1" stopColor="#7367D4" stopOpacity="0" />
                </linearGradient>
              </defs>
              <text x="0" y="150" textLength="1000" lengthAdjust="spacing">SphereCode</text>
            </svg>
          </div>
        </div>
        <div className="wrap">
          <div className="ft-top">
            <div className="ft-say">
              <p className="ft-motto">
                {current === 'home'
                  ? <>Somebody is awake. <span>It may as well be us.</span></>
                  : braid
                    ? <>Your store is open. <span>So is the desk.</span></>
                    : <>The queue doesn&rsquo;t close <span>when you do.</span></>}
              </p>
              <p className="ft-about">Outsourced customer support for ecommerce brands and property management
                companies, and the software several of them run on. Trained and managed by SphereCode, in our
                own offices, working inside your tools.</p>
              <div className="ft-times" aria-hidden="true">
                <Clock label="Islamabad desk" tz="Asia/Karachi" now={now} />
                <Clock label="Your time" now={now} />
                <span className="clk mono"><span className="clk-l">Cover</span><span className="clk-t">24/7</span></span>
              </div>
            </div>
            <nav className="ft-nav" aria-label="Footer">
              {/* "What we do", not "Industries": development is a service,
                  and it is not an industry we answer for */}
              <div>
                <h3 className="mono">What we do</h3>
                <ul>
                  <li><a href={href('ecommerce')}>Ecommerce &amp; Shopify support</a></li>
                  <li><a href={href('property')}>Property management support</a></li>
                  <li><a href={href('software')}>Software development</a></li>
                  <li><a href={href('pilot')}>Pilot week</a></li>
                </ul>
              </div>
              <div>
                <h3 className="mono">Company</h3>
                <ul>
                  <li><a href={BASE}>Home</a></li>
                  <li><a href={href('work')}>Work</a></li>
                  <li><a href={href('about')}>About</a></li>
                  <li><a href={href('contact')}>Contact</a></li>
                  <li><a href={bookHref()} {...bookAttrs()}>Book a call <IArrow size={14} /></a></li>
                </ul>
              </div>
            </nav>
            <div className="ft-deck"><Deck /></div>
          </div>

          <div className="ft-cta">
            <a className="btn btn--onband" href={bookHref()} {...bookAttrs()}>
              Book a 15-minute call <IArrow />
            </a>
          </div>

          <div className="ft-base">
            <div className="ft-contact">
              <span className="mono">Contact us</span>
              <a className="ft-mail" href={`mailto:${EMAIL}`}>{EMAIL}</a>
              <span>
                <a href={`tel:${PHONE.replace(/\s/g, '')}`}>{PHONE}</a>
                {' · '}{OFFICES.map((o) => o.city).join(', ')}
              </span>
            </div>
            <ul className="ft-social">
              {SOCIAL.map(({ key, name, url }) => {
                const Mark = SOCIAL_ICON[key]
                return (
                  <li key={key}>
                    <a href={url} target="_blank" rel="noopener noreferrer">
                      <Mark size={18} />
                      <span className="sr">{name}, opens in a new tab</span>
                    </a>
                  </li>
                )
              })}
            </ul>
            <div className="ft-legal">
              <span><a href={href('privacy')}>Privacy</a><a href={href('terms')}>Terms</a></span>
              <span>&copy; {new Date().getFullYear()} {BRAND}</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}

export function Page({ current, accent, overlay = false, children }) {
  useEffect(() => {
    const a = ACCENTS[accent] || ACCENTS[current]
    const root = document.documentElement
    if (a) root.setAttribute('data-acc', a)
    else root.removeAttribute('data-acc')
  }, [accent, current])

  /* lets the announcement band match the cover it now sits on top of */
  useEffect(() => {
    const root = document.documentElement
    if (overlay) root.setAttribute('data-oncover', '')
    else root.removeAttribute('data-oncover')
    return () => root.removeAttribute('data-oncover')
  }, [overlay])

  useFx()

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Header current={current} />
      <main id="main">{children}</main>
      <Footer current={current} />
    </>
  )
}
