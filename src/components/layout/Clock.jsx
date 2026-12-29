import { hoursMinutes } from '@/lib/time'

/* "Islamabad desk" is where the team sits; "Your time" is the visitor's own
   clock. Between them they say the one thing the company sells: someone is
   at the desk whatever your clock reads. */
export function Clock({ label, tz, now }) {
  const [h, m] = hoursMinutes(now, tz)
  return (
    <span className="clk mono">
      <span className="clk-l">{label}</span>
      <span className="clk-t">{h}<i>:</i>{m}</span>
    </span>
  )
}
