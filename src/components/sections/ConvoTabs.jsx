import { useRef, useState } from 'react'
import { Reveal } from '@/components/motion/Reveal'

/* ====================================================== conversation tabs ===
   One panel, a row of tabs above it, and a worked example inside each.

   Both long pages close an argument on this. Prose can say the desk answers
   at 2am; a thread timestamped 2:07am with an answer at 2:07am is the thing
   somebody actually believes. So the register matters more than the markup:
   every line is written the way the work really reads, and the panel says
   "example conversation" out loud, because none of these is a transcript and
   publishing a real one would mean publishing somebody's customer.

   Real tabs, not styled links: arrow keys move between them, Home and End
   jump to the ends, roving tabindex keeps the group one stop on the way
   through, and only the open panel is in the document. `idp` namespaces the
   ids so two of these can sit on one page without colliding.

   Each convo is { id, tab, who, when, lines: [side, time, text][], did },
   where side is 'them' or 'us'. */
export function ConvoTabs({ convos, label = 'Example conversations', idp = 'ct' }) {
  const [at, setAt] = useState(0)
  const tabs = useRef([])

  const key = (e) => {
    const map = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }
    if (e.key === 'Home' || e.key === 'End') {
      e.preventDefault()
      const i = e.key === 'Home' ? 0 : convos.length - 1
      setAt(i); tabs.current[i]?.focus()
      return
    }
    const d = map[e.key]
    if (!d) return
    e.preventDefault()
    const i = (at + d + convos.length) % convos.length
    setAt(i); tabs.current[i]?.focus()
  }

  const c = convos[at]
  return (
    <div className="pm-journey">
      <div className="pm-tabs" role="tablist" aria-label={label} onKeyDown={key}>
        {convos.map((x, i) => (
          <button
            key={x.id} type="button" role="tab" id={`${idp}t-${x.id}`}
            ref={(n) => { tabs.current[i] = n }}
            aria-selected={i === at} aria-controls={`${idp}p-${x.id}`}
            tabIndex={i === at ? 0 : -1}
            className={'pm-tab' + (i === at ? ' on' : '')}
            onClick={() => setAt(i)}
          >{x.tab}</button>
        ))}
      </div>

      <Reveal className="pm-panel" bare>
        <div className="pm-panel-top mono">
          <span>Example conversation</span>
          <span>{c.when}</span>
        </div>

        <div className="pm-chat" role="tabpanel" id={`${idp}p-${c.id}`} aria-labelledby={`${idp}t-${c.id}`} tabIndex={0}>
          <p className="pm-chat-who mono">{c.who}</p>
          <ol className="pm-msgs">
            {c.lines.map(([side, t, text], i) => (
              <li key={i} className={'pm-msg pm-msg--' + side}>
                <span className="pm-bub">{text}</span>
                <span className="pm-time mono">{side === 'us' ? 'Your team' : 'Them'} · {t}</span>
              </li>
            ))}
          </ol>
          <p className="pm-did"><b>What happened:</b> {c.did}</p>
        </div>
      </Reveal>
    </div>
  )
}
