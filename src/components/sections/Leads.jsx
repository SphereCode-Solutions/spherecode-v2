/* Live transfers and leads (home page). Everything claimed here is said in
   the film beside it (public/videos/leads.mp4): the trades, the three steps
   and the four things delivered. No volumes, prices or results, because none
   have been agreed. */
import { bookHref, bookAttrs } from '@/lib/links'
import { IArrow } from '@/components/icons/Icons'
import { Reveal } from '@/components/motion/Reveal'
import { Clip } from '@/components/sections/Clip'

const LANDS = [
  ['Live transfers', 'We check who they are and what they want, then put them through while they are still on the line.'],
  ['Booked appointments', 'A time in your calendar with someone expecting your call.'],
  ['Inbound calls', 'People who rang first, sent to your sales line.'],
  ['Leads in real time', 'Passed on as they come in, not in a list at the end of the week.'],
]

export function Leads() {
  return (
    <section className="lds" id="leads" aria-labelledby="leads-h">
      <div className="wrap">
        <div className="lds-in" data-night>
          <div className="lds-t">
            <Reveal as="h2" className="d2 pm-h lds-h" id="leads-h">
              We answer your calls. <span className="muted">We can bring you some, too.</span>
            </Reveal>
            <p className="lds-p">
              For roofing, HVAC, solar, windows, plumbing and Medicare sales teams who are tired of
              buying lists of people who never pick up.
            </p>
            <dl className="lds-l">
              {LANDS.map(([t, b]) => <div key={t}><dt>{t}</dt><dd>{b}</dd></div>)}
            </dl>
            <a className="btn lds-b" href={bookHref()} {...bookAttrs()}>Book a 15-minute call <IArrow /></a>
          </div>
          <div className="lds-v">
            <Clip name="leads" w={1080} h={1440}
                  label="How live transfers work: a lead is verified, their intent is confirmed, and the call is transferred live. Shown with an example homeowner who needs a roof repair and an example Medicare caller." />
            <p className="lds-n">The callers shown are examples.</p>
          </div>
        </div>
      </div>
    </section>
  )
}
