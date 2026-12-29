import { useEffect, useState } from 'react'
import { BASE, href, shotSet } from '@/lib/links'
import { IArrow } from '@/components/icons/Icons'
import useReducedMotion from '@/hooks/useReducedMotion'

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
export function Deck() {
  const n = DECK.length
  const [i, setI] = useState(0)
  const [prev, setPrev] = useState(-1)
  const [paused, setPaused] = useState(false)
  const [hover, setHover] = useState(false)
  const still = useReducedMotion()
  const go = (j) => { setPrev(i); setI(j) }
  useEffect(() => {
    if (still || paused || hover) return
    const id = setTimeout(() => go((i + 1) % n), 4600)
    return () => clearTimeout(id)
    // go and n are fixed per render of i; the timer restarts when these change
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
