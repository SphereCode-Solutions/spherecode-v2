import { Reveal } from '@/components/motion/Reveal'

/* ================================================ the assistant add-on ===
   An add-on, and the copy leads with that — this is work for an account
   that already has a desk running, not a second thing sold cold. Kept to a
   plain list of what the work actually is, because the argument was already
   made above it and repeating it here would just be louder. */
export function Assistants({ items, cta }) {
  return (
    <Reveal className="va">
      <ul className="va-grid">
        {items.map((t) => <li key={t}>{t}</li>)}
      </ul>
      <div className="va-cta">{cta}</div>
    </Reveal>
  )
}
