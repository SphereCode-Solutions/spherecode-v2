import { useEffect } from 'react'
import { openCover } from '@/motion/cover'

/* The shape of a page before its content has arrived: the bar, a cover
   with a headline and a line of prose, and two sections. The same shapes
   are in index.html's #root, so the skeleton is on screen before any code;
   its styles are there too (inline), for the same reason. Shown while a
   page's code loads, and, with `offline`, when it cannot load because the
   connection is gone and this page has not been saved for offline yet.
   While loading, the scene wipe stays shut (the page opens it once it has
   drawn); offline there is no page to do that, so the skeleton opens it. */
export function PageSkeleton({ offline = false, onRetry }) {
  useEffect(() => { if (offline) openCover() }, [offline])
  return (
    <div className="sk" aria-busy={!offline}>
      <div className="sk-bar"><i className="sk-logo" /><i /><i /><i /><i className="sk-inv" /></div>
      <div className="sk-cover">
        <div className="sk-wrap">
          <i className="sk-line sk-h" />
          <i className="sk-line sk-h sk-h2" />
          <i className="sk-line" /><i className="sk-line sk-short" />
          {offline && (
            <div className="sk-note" role="status">
              <b>You are offline.</b>
              <span>This page has not been saved on this device yet. It will open as soon as you are back online.</span>
              <button type="button" className="btn btn--onband" onClick={onRetry}>Try again</button>
            </div>
          )}
        </div>
      </div>
      <div className="sk-wrap sk-body">
        {[0, 1].map((i) => (
          <div key={i} className="sk-sec">
            <i className="sk-line sk-h3" />
            <i className="sk-line" /><i className="sk-line" /><i className="sk-line sk-short" />
            <div className="sk-cards"><i /><i /><i /></div>
          </div>
        ))}
      </div>
    </div>
  )
}
