import { useState } from 'react'

/* Single-open accordion.

   Accessibility: each question is a real <button> inside its own heading, so
   screen-reader users can jump between questions by heading as well as by
   tab. The button owns aria-expanded and points at its panel with
   aria-controls; the panel is a labelled region. Collapsed panels use the
   `hidden` attribute rather than height:0, so their text is out of the
   accessibility tree and their links are out of the tab order — a panel
   clipped with overflow:hidden would still be reachable by keyboard while
   invisible. The open animation is therefore on the content, not the box. */
export default function Faq({ items, idBase = 'faq' }) {
  const [open, setOpen] = useState(0)

  return (
    <div className="faq">
      {items.map(([q, a], i) => {
        const isOpen = open === i
        return (
          <div className="faq-i" key={q}>
            <h3>
              <button
                type="button"
                className="faq-q"
                id={`${idBase}-b${i}`}
                aria-expanded={isOpen}
                aria-controls={`${idBase}-p${i}`}
                onClick={() => setOpen(isOpen ? -1 : i)}
              >
                {q}
                <span className="faq-x" aria-hidden="true" />
              </button>
            </h3>
            <div
              className="faq-a"
              id={`${idBase}-p${i}`}
              role="region"
              aria-labelledby={`${idBase}-b${i}`}
              hidden={!isOpen}
            >
              <p>{a}</p>
            </div>
          </div>
        )
      })}
    </div>
  )
}
