import { useLayoutEffect, useRef } from 'react'

/* ------------------------------------------------------------------ reveal */
export function Reveal({ as: Tag = 'div', className = '', delay = 0, bare = false,
                         style, children, ...rest }) {
  const el = useRef(null)
  // The settled state is the CSS default. We opt an element INTO the animation
  // only once we know JS runs and motion is wanted, so a stalled observer,
  // a script error or reduced-motion can never strand content invisible.
  useLayoutEffect(() => {
    const n = el.current
    if (!n || !('IntersectionObserver' in window)) return
    if (window.matchMedia('(prefers-reduced-motion:reduce)').matches) return
    n.classList.add('pre')
    const show = () => n.classList.add('in')
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) { show(); io.unobserve(e.target) } }),
      { threshold: 0, rootMargin: '0px 0px -8% 0px' })
    io.observe(n)
    const t = setTimeout(show, 4000)          // last resort: never leave it hidden
    return () => { clearTimeout(t); io.disconnect() }
  }, [])
  // `bare` keeps the pre/in state machine but skips the .rv fade, for things
  // that animate some other way — the chain's connector draws instead.
  const cls = ((bare ? '' : 'rv ') + className).trim()
  const st = delay ? { ...style, '--d': `${delay}ms` } : style
  return <Tag ref={el} className={cls} style={st} {...rest}>{children}</Tag>
}
