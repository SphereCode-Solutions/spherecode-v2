import { Reveal } from '@/components/motion/Reveal'

/* ======================================================= the cost table ===
   Two arrangements side by side, row by row. A real <table>: the rows are
   the same question asked of both columns, which is exactly what a table is
   for, and a screen reader reading "Nights and weekends — SphereCode —
   covered" gets the comparison the sighted reader gets.

   One number on it is sourced and the citation sits directly under the
   table, linked, because it is a federal statistic and anybody is entitled
   to check it. Everything else is a difference in how the two arrangements
   work rather than a measurement, and the footnote says so rather than
   letting the table imply otherwise.

   On a narrow screen the row label stays put and the two answers stack under
   it, so the comparison survives without a horizontal scroller. */
export function CostTable({ cost }) {
  return (
    <Reveal className="cmp">
      <table className="cmp-t">
        <caption className="cmp-cap">
          What each arrangement costs you, and what it asks of you
        </caption>
        <thead>
          <tr>
            <th scope="col"><span className="sr">What</span></th>
            {cost.columns.map((c, i) => (
              <th scope="col" key={c} className={i ? 'is-us' : undefined}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {cost.rows.map(([label, a, b]) => (
            <tr key={label}>
              <th scope="row">{label}</th>
              <td data-l={cost.columns[0]}>{a}</td>
              <td data-l={cost.columns[1]} className="is-us">{b}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <p className="cmp-src mono">
        <a href={cost.source.url} target="_blank" rel="noopener noreferrer">
          {cost.source.text}
        </a>
      </p>
      <p className="cmp-fine">{cost.footnote}</p>
    </Reveal>
  )
}
