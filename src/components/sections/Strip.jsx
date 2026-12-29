import { CLIENTS } from '@/config/site'

/* -------------------------------------------------------------- components */
/* The client names as a slow marquee: two copies of the row slide exactly
   -50%, so the loop is seamless at any width. Only the first copy is in the
   accessibility tree, and it pauses under the pointer so a name can be
   clicked without chasing it. Without motion it is a still, centred row. */
export function Strip({ label = 'Brands we answer for' }) {
  const row = (hide) => (
    <ul className="strip-row" aria-hidden={hide || undefined}>
      {[...CLIENTS, ...CLIENTS].map((c, i) => (
        <li key={c.name + i}>
          <a className="strip-n" href={c.url} target="_blank" rel="noopener"
             tabIndex={hide || i >= CLIENTS.length ? -1 : undefined}>{c.name}</a>
          <i className="strip-dot" aria-hidden="true" />
        </li>
      ))}
    </ul>
  )
  return (
    <div className="strip">
      <p className="strip-l mono">{label}</p>
      <div className="strip-view"><div className="strip-track">{row(false)}{row(true)}</div></div>
    </div>
  )
}
