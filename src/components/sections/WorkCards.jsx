import { Fragment } from 'react'
import { IArrow } from '@/components/icons/Icons'
import { Reveal } from '@/components/motion/Reveal'

/* ===================================================== the client strip ===
   The only place on the site where a client is named, and the only place
   where website work is mentioned at all — it is a fact about one job, not
   something we sell, and it must never read as a service.

   Facts, not adjectives: each card is a short list of things that are true
   and checkable, with a link to the company so anybody can go and look. The
   quote slot renders nothing at all when it is empty, so a real one can be
   dropped into data/work.json later without touching this file. No invented
   quotes stand in for the gap in the meantime. */
export function WorkCards({ clients, heading, lede, nums = true, hl: NH = 'h3' }) {
  /* the number is an index into the full list; a page showing one client has
     nothing to index, so it is dropped rather than left pointing at nothing */
  const showN = nums && clients.length > 1
  return (
    <div className="work">
      {(heading || lede) && (
        <Reveal className="work-top">
          {heading && <h2 className="d2 work-h">{heading}</h2>}
          {lede && <p className="work-lede">{lede}</p>}
        </Reveal>
      )}
      <ul className="work-rows">
        {clients.map((c, i) => (
          <Reveal as="li" className="wkr" key={c.id} delay={i * 80}>
            <div className="wkr-id">
              {showN && <span className="wkr-n mono" aria-hidden="true">{c.n}</span>}
              <span className="wkr-tag mono">{c.tag}</span>
              <NH className="wkr-name">{c.name}</NH>
              <p className="wkr-line">{c.line}</p>
              <a className="wkr-a mono" href={c.url} target="_blank" rel="noopener noreferrer">
                {c.url.replace(/^https?:\/\//, '')}
                <IArrow size={13} />
                <span className="sr"> (opens in a new tab)</span>
              </a>
            </div>
            <div className="wkr-side">
              <dl className="wkr-facts">
                {c.facts.map(([k, v]) => (
                  <Fragment key={k}>
                    <dt className="mono">{k}</dt>
                    <dd>{v}</dd>
                  </Fragment>
                ))}
              </dl>
              {c.quote ? <blockquote className="wkr-q">{c.quote}</blockquote> : null}
            </div>
          </Reveal>
        ))}
      </ul>
    </div>
  )
}
