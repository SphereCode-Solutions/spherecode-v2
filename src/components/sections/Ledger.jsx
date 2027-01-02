import { useEffect, useRef } from 'react'
import { Reveal } from '@/components/motion/Reveal'

/* ============================================================== the ledger ===
   A numbered list where the number means something, or a plain one where it
   does not. Three pages use it: steps in a sequence get `steps`, concurrent
   facts get `plain` and no numbers at all, because 01/02/03 on a list that is
   not a sequence is decoration pretending to be structure.

   `hl` sets the items' heading level: they sit at h3 under a section's h2,
   but at h4 when a sub-head comes between. Saying so is what makes heading
   navigation land where a reader expects. */
export function Ledger({ items, steps = false, plain = false, marked = false, hl: H = 'h3' }) {
  const Tag = plain ? 'ul' : 'ol'
  const list = useRef(null)
  /* the row crossing the middle of the screen is lit (html.fx only: without
     motion every row simply reads at full strength) */
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('is-lit', e.isIntersecting)),
      { rootMargin: '-46% 0px -46% 0px' })
    ;[...list.current.children].forEach((li) => io.observe(li))
    return () => io.disconnect()
  }, [])
  /* `marked`: the rows carry their own marker in the first column rather than
     a running number — "Day one", "Days two to four". A sequence whose steps
     are already named should say the name, not count them again. */
  return (
    <Tag ref={list} className={'ec-layers' + (steps ? ' is-steps' : '') + (plain ? ' is-plain' : '')
      + (marked ? ' is-marked' : '')}>
      {items.map((row, i) => {
        const [mark, t, b] = marked ? row : [null, row[0], row[1]]
        return (
          <Reveal as="li" className="ec-layer" key={t} delay={i * 70}>
            {marked
              ? <span className="ec-layer-n mono">{mark}</span>
              : !plain && (
                <span className="ec-layer-n mono" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
              )}
            <div><H>{t}</H><p>{b}</p></div>
          </Reveal>
        )
      })}
    </Tag>
  )
}
