import { useEffect, useState } from 'react'

/* the time now, refreshed every few seconds; null until mounted so the
   page never ships a stale time */
export default function useNow(every = 5000) {
  const [now, setNow] = useState(null)
  useEffect(() => {
    const t = () => setNow(new Date())
    t()
    const id = setInterval(t, every)
    return () => clearInterval(id)
  }, [every])
  return now
}
