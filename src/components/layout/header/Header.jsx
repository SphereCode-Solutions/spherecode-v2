import { useCallback, useEffect, useRef, useState } from 'react'
import { EMAIL, PHONE } from '@/config/site'
import { href, bookHref, bookAttrs } from '@/lib/links'
import { SiteLogo } from '@/components/brand/SiteLogo'
import { IChat, IPhone, IMail, IRocket, IArrow } from '@/components/icons/Icons'
import { Clock } from '@/components/layout/Clock'
import { Drop } from '@/components/layout/header/Drop'
import { Sheet } from '@/components/layout/header/Sheet'
import { useNight } from '@/components/layout/header/useNight'
import { SERVICES, MENUS } from '@/components/layout/header/menus'
import useNow from '@/hooks/useNow'

const Row = ({ to, Icon, t, b, ...rest }) => (
  <a className="stk-row" href={to} {...rest}>
    <span className="stk-ico"><Icon size={17} /></span>
    <span><b>{t}</b><span>{b}</span></span>
  </a>
)

/* ------------------------------------------------------------------- header
   The logo, the four links centred, and on the right the desk's own time
   and the one action.
     - at the top of a page it has no ground of its own. Once the page moves
       it becomes a floating pane, and it takes the time of day behind it:
       paper by day, glass by night (useNight)
     - the emblem's bead marks the page you are on, and travels to the link
       you point at
     - Services and Contact open a panel
     - on a phone the links move to a sheet behind the menu button */
export function Header({ current }) {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const bar = useRef(null)
  const nav = useRef(null)
  const burger = useRef(null)
  const now = useNow()
  const night = useNight(bar)
  const close = useCallback((refocus) => { setOpen(false); if (refocus === true) burger.current.focus() }, [])

  /* covers reach up behind the bar, so where it ends is measured rather
     than assumed */
  useEffect(() => {
    const el = bar.current
    const measure = () => document.documentElement.style
      .setProperty('--navh', Math.round(el.offsetTop + el.offsetHeight) + 'px')
    measure()
    // next frame: it can change the page's height, which others are watching
    let raf = 0
    const ro = new ResizeObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(measure) })
    ro.observe(el)
    return () => { cancelAnimationFrame(raf); ro.disconnect() }
  }, [])

  useEffect(() => {
    let raf = 0
    const read = () => { raf = 0; setScrolled(window.scrollY > 8) }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(read) }
    read()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => { window.removeEventListener('scroll', onScroll); if (raf) cancelAnimationFrame(raf) }
  }, [])

  /* the bead: under the link being pointed at or focused, else under the
     current page's; away when there is neither */
  const bead = useCallback((tile) => {
    const n = nav.current
    const at = tile || n.querySelector('.tile[aria-current], .tile[data-here]')
    n.toggleAttribute('data-bead', !!at)
    if (!at) return
    const t = at.querySelector('span').getBoundingClientRect()
    n.style.setProperty('--bx', (t.left + t.width / 2 - n.getBoundingClientRect().left).toFixed(1) + 'px')
  }, [])
  useEffect(() => {
    bead()
    const rest = () => bead()
    document.fonts?.ready.then(() => nav.current && bead())
    window.addEventListener('resize', rest)
    return () => window.removeEventListener('resize', rest)
  }, [bead, current])
  const point = (e) => { const d = e.target.closest('.tile, .hd-drop'); if (d) bead(d.matches('.tile') ? d : d.querySelector('.tile')) }

  const tile = (k, label, i) => (
    <a className="tile hd-i" href={href(k)} style={{ '--i': i }}
       aria-current={current === k ? 'page' : undefined}>
      <span>{label}</span>
    </a>
  )

  return (
    <header ref={bar} className={'hd' + (scrolled ? ' is-scrolled' : '') + (night || open ? ' is-night' : '') + (open ? ' is-open' : '')}>
      <span className="hd-i hd-logo" style={{ '--i': 0 }}><SiteLogo /></span>

      <nav className="hd-nav" aria-label="Main" ref={nav}
           onPointerOver={point} onPointerLeave={() => bead()} onFocus={point} onBlur={() => bead()}>
        <Drop label="Services" i={1} current={current} wide keys={SERVICES.map((x) => x[0])}>
          <div className="stk-grid">
            {MENUS.map((m) => (
              <div key={m.key}>
                <a className="stk-h" href={href(m.key)} aria-current={current === m.key ? 'page' : undefined}>
                  {m.label} <IArrow size={14} />
                </a>
                {m.items.map(([Icon, t, b, at]) => (
                  <Row key={t} to={href(m.key) + (at ? '#' + at : '')} Icon={Icon} t={t} b={b} />
                ))}
              </div>
            ))}
          </div>
          <div className="stk-grid stk-foot">
            {SERVICES.slice(2).map(([k, Icon, t, b]) => (
              <Row key={k} to={href(k)} Icon={Icon} t={t} b={b} aria-current={current === k ? 'page' : undefined} />
            ))}
          </div>
        </Drop>
        {tile('work', 'Work', 2)}
        {tile('about', 'About', 3)}
        <Drop label="Contact" to={href('contact')} i={4} current={current} keys={['contact']}>
          <Row to={href('contact')} Icon={IChat} t="Send a message" b="We reply within one working day" />
          <Row to={`mailto:${EMAIL}`} Icon={IMail} t={EMAIL} b="Email" />
          <Row to={`tel:${PHONE.replace(/\s/g, '')}`} Icon={IPhone} t={PHONE} b="Phone" />
          <div className="stk-foot">
            <Row to={href('pilot')} Icon={IRocket} t="Pilot week" b="One real queue, five days, reported daily" />
          </div>
        </Drop>
        <i className="hd-bead" aria-hidden="true" />
      </nav>

      <div className="hd-side">
        <span className="hd-clocks hd-i" style={{ '--i': 5 }} aria-hidden="true">
          <Clock label="Islamabad desk" tz="Asia/Karachi" now={now} />
        </span>
        <a className="btn hd-book hd-i" style={{ '--i': 6 }} href={bookHref()} {...bookAttrs()}>
          Book a call
        </a>
        <button type="button" className="hd-menu" ref={burger} aria-expanded={open} aria-controls="sheet"
                aria-label={open ? 'Close the menu' : 'Open the menu'} onClick={() => setOpen((v) => !v)}>
          <i /><i />
        </button>
      </div>
      <Sheet open={open} close={close} current={current} />
    </header>
  )
}
