/* [hour, minute] for a date in a time zone (the visitor's own when tz is
   left out); dashes until there is a date, so nothing renders a stale time. */
export const hoursMinutes = (now, tz) => {
  if (!now) return ['--', '--']
  const o = { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }
  if (tz) o.timeZone = tz
  const parts = new Intl.DateTimeFormat('en-GB', o).formatToParts(now)
  return [parts.find((x) => x.type === 'hour').value, parts.find((x) => x.type === 'minute').value]
}
