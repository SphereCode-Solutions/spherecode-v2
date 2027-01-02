/* The client accounts as full panels, one laid over the last as you scroll
   (/work/). Same facts as WorkCards, from data/work.json. Each shows the
   site we built for them: two as screenshots, Frontier Windows as a short
   film of theirs, on a panel in the film's own navy so it has no edges. The stacking is position: sticky, so with
   no script it still works, and short or narrow screens get a plain list. */
import { IArrow } from '@/components/icons/Icons'
import { Clip } from '@/components/sections/Clip'
import { BASE, shotSet } from '@/lib/links'

const SHOTS = {
  surkhab: ['shot-surkhab.jpg', 1600, 956, 'Surkhab’s Shopify storefront, which we built.'],
  fahhm: ['shot-fahhm.jpg', 1600, 956, 'FAHHM’s website, which we built.'],
}

export function ClientStack({ clients }) {
  return (
    <ol className="cst">
      {clients.map((c, i) => {
        const shot = SHOTS[c.id]
        return (
          <li key={c.id} className={'cst-c cst-c--' + c.id} style={{ '--i': i }}>
            <article className="cst-in" data-night={c.id === 'surkhab' ? undefined : ''}>
              <div className="cst-t">
                <p className="cst-tag">{c.tag.replace(' · ', ', ')}</p>
                <h2 className="cst-name">{c.name}</h2>
                <p className="cst-line">{c.line}</p>
                <dl className="cst-facts">
                  {c.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
                </dl>
                <a className="cst-a" href={c.url} target="_blank" rel="noopener noreferrer">
                  {c.url.replace(/^https?:\/\//, '')} <IArrow size={15} />
                  <span className="sr"> (opens in a new tab)</span>
                </a>
              </div>
              <div className="cst-art">
                {shot
                  ? <img src={BASE + 'images/' + shot[0]} srcSet={shotSet(shot[0], shot[1])} sizes="(max-width: 899px) 90vw, 52vw"
                         width={shot[1]} height={shot[2]} alt={shot[3]} loading={i ? 'lazy' : undefined} decoding="async" />
                  : <Clip name="frontier-site" w={480} h={592} what="the film"
                          label="A tour of the Frontier Windows website, which we built: the home page, the product range and the price promise on a desktop, then the same site on a phone." />}
              </div>
            </article>
          </li>
        )
      })}
    </ol>
  )
}
