import { Reveal } from '@/components/motion/Reveal'

/* ============================================================ the manifest ===
   Where it arrives, what lands, who takes it — the same three columns on
   every page that runs one. It is a table of work, not a feature grid: the
   first column is the channel because that is what a reader recognises first,
   and the last is the routing rule, stated per kind of work rather than as a
   claim about how much the AI gets through.

   `takes` maps the routing key to its words, so a page can say "a person" in
   its own register without the component knowing anything about AI. */
export function Manifest({ rows, takes, head = ['Where it arrives', 'What lands', 'Who takes it'] }) {
  return (
    <div className="ec-queue">
      <div className="ec-queue-head mono" aria-hidden="true">
        {head.map((h) => <span key={h}>{h}</span>)}
      </div>
      {rows.map(([t, where, who, b], i) => (
        <Reveal className="ec-row" key={t} delay={i * 50}>
          <span className="ec-row-ch mono">{where}</span>
          <div className="ec-row-b">
            <h3>{t}</h3>
            <p>{b}</p>
          </div>
          <span className={'ec-row-who mono is-' + who}>{takes[who]}</span>
        </Reveal>
      ))}
    </div>
  )
}
