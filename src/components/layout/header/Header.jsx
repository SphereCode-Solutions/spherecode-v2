import { useEffect, useRef, useState } from 'react'
import { EMAIL, PHONE } from '@/config/site'
import { href, bookHref, bookAttrs } from '@/lib/links'
import { Emblem } from '@/components/brand/Emblem'
import { SiteLogo } from '@/components/brand/SiteLogo'
import { IChat, IPhone, IMail, IClock, IChart, IUsers, ISpark, IArrow } from '@/components/icons/Icons'
import { Clock } from '@/components/layout/Clock'
import { Drop } from '@/components/layout/header/Drop'
import { SERVICES, MENUS } from '@/components/layout/header/menus'
import useNow from '@/hooks/useNow'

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
      <span className="hd-i hd-logo" style={{ '--i': 0 }}><SiteLogo /></span>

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
