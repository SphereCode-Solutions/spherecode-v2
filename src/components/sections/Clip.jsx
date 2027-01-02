import { useEffect, useRef, useState } from 'react'
import { BASE } from '@/lib/links'

/* A short film from public/videos/: <name>.mp4 and its still, <name>.jpg.

   By default it is the still and a Play button. Where motion is welcome and
   data is not being saved, it plays on its own, silent, while it is on
   screen, and stops when it leaves. Nothing but the still is downloaded
   until then. Pausing it is remembered: it does not start again by itself.
   Sound is only ever turned on by the visitor. */
export function Clip({ name, w, h, label, what = 'the video' }) {
  const video = useRef(null)
  const held = useRef(false)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(true)

  const start = () => { video.current.play().catch(() => {}) }   // refused: stays a still

  useEffect(() => {
    const v = video.current
    const auto = !window.matchMedia('(prefers-reduced-motion:reduce)').matches && !navigator.connection?.saveData
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) v.pause()
      else if (auto && !held.current) start()
    }, { threshold: 0.4 })
    io.observe(v)
    return () => io.disconnect()
  }, [])

  const toggle = () => {
    held.current = playing
    if (playing) video.current.pause()
    else start()
  }
  const sound = () => {
    const v = video.current
    v.muted = !v.muted
    setMuted(v.muted)
    if (!v.muted && v.paused) { held.current = false; start() }
  }

  return (
    <div className="clip">
      <video ref={video} src={`${BASE}videos/${name}.mp4`} poster={`${BASE}videos/${name}.jpg`}
             width={w} height={h} muted loop playsInline preload="none" aria-label={label}
             onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
      <div className="clip-c">
        <button type="button" onClick={toggle}>{playing ? 'Pause' : 'Play'}<span className="sr"> {what}</span></button>
        <button type="button" onClick={sound}>{muted ? 'Sound on' : 'Sound off'}<span className="sr">, {what}</span></button>
      </div>
    </div>
  )
}
