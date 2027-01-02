import { useEffect } from 'react'
import { EMAIL, PHONE } from '@/config/site'
import { href, bookHref, bookAttrs } from '@/lib/links'
import { IArrow } from '@/components/icons/Icons'
import { SERVICES } from '@/components/layout/header/menus'

/* The phone's menu: every page on one sheet of night, under the bar. While
   it is open the page behind is inert and does not scroll; Escape, a link
   or a wider window closes it. */
export function Sheet({ open, close, current }) {
  useEffect(() => {
    if (!open) return
    const root = document.documentElement
    const behind = document.querySelectorAll('#main, .ft')
    const esc = (e) => { if (e.key === 'Escape') close(true) }
    const wide = window.matchMedia('(min-width:768px)')
    const out = () => close()
    root.style.overflow = 'hidden'
    behind.forEach((el) => { el.inert = true })
    document.addEventListener('keydown', esc)
    wide.addEventListener('change', out)
    return () => {
      root.style.overflow = ''
      behind.forEach((el) => { el.inert = false })
      document.removeEventListener('keydown', esc)
      wide.removeEventListener('change', out)
    }
  }, [open, close])
  const link = (k, label) => (
    <li key={k}><a href={href(k)} aria-current={current === k ? 'page' : undefined}>{label}</a></li>
  )
  return (
    <div className="sheet" id="sheet" data-open={open || undefined} onClick={(e) => e.target.closest('a') && close()}>
      <nav aria-label="Menu">
        <ul className="sheet-big">
          {SERVICES.map(([k, , t]) => link(k, t))}
        </ul>
        <ul className="sheet-sub">
          {link('work', 'Work')}{link('about', 'About')}{link('contact', 'Contact')}
        </ul>
      </nav>
      <div className="sheet-end">
        <a className="btn" href={bookHref()} {...bookAttrs()}>Book a 15-minute call <IArrow /></a>
        <p><a href={`mailto:${EMAIL}`}>{EMAIL}</a><a href={`tel:${PHONE.replace(/\s/g, '')}`}>{PHONE}</a></p>
      </div>
    </div>
  )
}
