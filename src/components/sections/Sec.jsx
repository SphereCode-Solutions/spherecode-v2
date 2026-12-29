/* =====================================================================
   The editorial layout kit.

   Both long industry pages are set the same way: a numbered margin mark, a
   prose column, a narrow column of side notes, and — when a figure needs the
   whole measure — a full-width slot beneath. These two components are that
   system. They were written for the property page and pulled out here the
   day the ecommerce page needed them too, which is why the class prefix is
   still pm-: the stylesheet treats it as the shared editorial namespace.
   ===================================================================== */
import { Reveal } from '@/components/motion/Reveal'

/* center: the section stands on its own axis (a closing form, say): heading,
   prose and note centred over a figure that takes the full width */
export function Sec({ id, n, title, children, notes, full, wide = false, center = false }) {
  return (
    <section className={'pm-sec' + (wide ? ' pm-sec--wide' : '') + (center ? ' pm-sec--center' : '')} id={id} aria-labelledby={id + '-h'}>
      <div className="wrap pm-grid">
        <Reveal className="pm-n mono" bare>{n}</Reveal>
        <div className="pm-body">
          <Reveal as="h2" className="d2 pm-h" id={id + '-h'}>{title}</Reveal>
          {children}
        </div>
        <div className="pm-notes">
          {(notes || []).map(([label, body, source, url]) => (
            <Reveal className="pm-note" key={label}>
              {/* the label used to point at a margin number ("01.A"); with the
                  numbers gone it just says what this is */}
              <span className="pm-note-l mono">Note</span>
              <p>{body}</p>
              {source && (
                <p className="pm-note-s mono">
                  {url ? <a href={url} target="_blank" rel="noopener nofollow">{source}</a> : source}
                </p>
              )}
            </Reveal>
          ))}
        </div>
        {/* A figure wants the whole measure, not the prose column: the chart
            and the software wall both died inside 670px. */}
        {full && <div className="pm-full">{full}</div>}
      </div>
    </section>
  )
}
