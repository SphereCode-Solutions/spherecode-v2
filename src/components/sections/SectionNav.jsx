import { useEffect, useRef, useState } from 'react'
import { IChevron } from '@/components/icons/Icons'

export function SectionNav({ sections, endSel = '.pm-cta' }) {
  const [at, setAt] = useState(-1)
  const [open, setOpen] = useState(false)
  const [tuck, setTuck] = useState(false)
  const box = useRef(null)

  useEffect(() => {
    let raf = 0, lastY = window.scrollY
    const read = () => {
      raf = 0
      // out of the way while reading down the page, back on the way up:
      // on a short screen the pill would otherwise sit on the copy
      const y = window.scrollY
      if (Math.abs(y - lastY) > 6) { setTuck(y > lastY); lastY = y }
      const line = window.innerHeight * 0.4
      let found = -1
      sections.forEach(([id], i) => {
        const n = document.getElementById(id)
        if (n && n.getBoundingClientRect().top <= line) found = i
      })
      // stand down over the closing CTA and the footer, where it would sit
      // on top of the copy instead of beside it
      const end = document.querySelector(endSel)
      if (end && end.getBoundingClientRect().top < window.innerHeight * 0.85) found = -1
      setAt(found)
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(read) }
    read()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
    // sections and endSel are fixed for the life of a page
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!open) return
    const away = (e) => { if (box.current && !box.current.contains(e.target)) setOpen(false) }
    const esc = (e) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('pointerdown', away)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('pointerdown', away)
      document.removeEventListener('keydown', esc)
    }
  }, [open])

  // nothing to point at until the first section is behind you
  const cur = at < 0 ? null : sections[at]

  return (
    <div className={'pm-secnav' + (cur ? ' show' : '') + (tuck && !open ? ' tuck' : '')} ref={box}>
      <div className={'pm-secnav-list' + (open ? ' open' : '')}>
        {sections.map(([id, n, label]) => (
          <a key={id} href={'#' + id} onClick={() => setOpen(false)}
             aria-current={cur && cur[0] === id ? 'true' : undefined}>
            <i className="mono">{n}</i>{label}
          </a>
        ))}
      </div>
      <button type="button" className="pm-secnav-btn" aria-expanded={open}
              onClick={() => setOpen((v) => !v)}>
        <i className="mono">{cur ? cur[1] : '—'}</i>
        <span>{cur ? cur[2] : 'Contents'}</span>
        <IChevron cls="chev" />
      </button>
    </div>
  )
}
