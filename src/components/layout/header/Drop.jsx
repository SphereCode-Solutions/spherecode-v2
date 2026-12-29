import { useEffect, useRef, useState } from 'react'
import { IChevron } from '@/components/icons/Icons'

/* a tile that opens a stack of cards: on hover where there is hover, on
   focus, and on tap. A link tile's first tap on touch opens the stack and
   the second follows the link, so a touch user can reach both. */
export function Drop({ label, Icon, to, invert, wide, current, keys = [], i, children }) {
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
