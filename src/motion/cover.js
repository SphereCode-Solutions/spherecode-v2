/* The transition between pages: night climbs the screen behind the lit edge
   of the sphere, and the next page comes up under it (its look is inline in
   index.html, so it can show before any stylesheet has loaded).

     openCover()   the sheet goes on up and off, uncovering the page
     closeCover()  the sheet comes up from below; `then` runs once the
                   screen is covered
     pageWipe()    follows every link to another page of the site through
                   closeCover(), so leaving a page plays the first half of the
                   transition and arriving at the next plays the second

   The site is one HTML file per URL, so the "background load" is the browser
   fetching the next page while the sheet holds the screen. Links are
   prefetched as soon as the pointer or focus reaches them, so by the time
   the screen is covered the next page is usually already here. */

// the sheet's way out (index.html: .9s)
const OPEN_MS = 920
// the sheet is up and the emblem has faded in
const CLOSE_MS = 740
// how long the cover stays on arrival: a first visit sees the emblem draw
// itself, coming from another page it is already there
const FIRST_MS = 800, NEXT_MS = 260
export const holdMs = () => (root().classList.contains('ld-on') ? NEXT_MS : FIRST_MS)
// told to the next page (read in index.html)
const ON = 'sc-on'

const root = () => document.documentElement
const flush = () => { const w = document.getElementById('wipe'); if (w) void w.offsetWidth }

export function openCover(done) {
  const r = root()
  if (!r.classList.contains('ld')) { if (done) done(); return }
  r.classList.add('ld-out')
  setTimeout(() => { r.classList.remove('ld', 'ld-out', 'ld-on'); if (done) done() }, OPEN_MS)
}

export function closeCover(then) {
  const r = root()
  // the emblem's bead is wherever the clock says, here and on the next page
  r.style.setProperty('--wt', -(Date.now() % 2400) + 'ms')
  try { sessionStorage.setItem(ON, '1') } catch { /* private mode: it draws in again */ }
  r.classList.remove('ld', 'ld-out', 'ld-on')
  r.classList.add('wipe-pre')
  flush()                                   // start from below the screen
  r.classList.add('wipe')
  r.classList.remove('wipe-pre')
  setTimeout(then, CLOSE_MS)
}

/* which links get the transition: same site, a different page, opened in
   this tab, not a file, not a modified click (new tab, download...) */
function target(e) {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return null
  const a = e.target instanceof Element ? e.target.closest('a[href]') : null
  if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return null
  return page(a.href)
}
function page(hrefValue) {
  let url
  try { url = new URL(hrefValue, window.location.href) } catch { return null }
  const base = new URL(import.meta.env.BASE_URL, window.location.href).pathname
  if (url.origin !== window.location.origin || !url.pathname.startsWith(base)) return null
  if (url.pathname === window.location.pathname && url.search === window.location.search) return null
  if (/\.[a-z0-9]+$/i.test(url.pathname) && !/\.html?$/i.test(url.pathname)) return null
  return url
}

export function pageWipe() {
  const r = root()
  let leaving = 0
  const click = (e) => {
    const url = target(e)
    if (!url) return
    e.preventDefault()
    if (leaving) return
    leaving = setTimeout(() => { r.classList.remove('wipe', 'wipe-pre'); leaving = 0 }, 6000)
    closeCover(() => window.location.assign(url.href))
  }

  const seen = new Set()
  const warm = (e) => {
    const a = e.target instanceof Element ? e.target.closest('a[href]') : null
    const url = a && page(a.href)
    if (!url || seen.has(url.pathname)) return
    seen.add(url.pathname)
    const l = document.createElement('link')
    l.rel = 'prefetch'
    l.href = url.pathname
    document.head.appendChild(l)
  }

  /* Back and Forward can restore this page from memory exactly as it was
     left, covered; play the second half instead */
  const shown = (e) => {
    if (!e.persisted) return
    clearTimeout(leaving); leaving = 0
    r.classList.remove('wipe', 'wipe-pre')
    try { sessionStorage.removeItem(ON) } catch { /* nothing was saved */ }
    r.classList.add('ld', 'ld-on')
    flush()
    openCover()
  }

  document.addEventListener('click', click)
  document.addEventListener('pointerover', warm, { passive: true })
  document.addEventListener('focusin', warm)
  document.addEventListener('touchstart', warm, { passive: true })
  window.addEventListener('pageshow', shown)
  return () => {
    document.removeEventListener('click', click)
    document.removeEventListener('pointerover', warm)
    document.removeEventListener('focusin', warm)
    document.removeEventListener('touchstart', warm)
    window.removeEventListener('pageshow', shown)
    clearTimeout(leaving)
  }
}
