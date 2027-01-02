/* The site's service worker: what lets it open without a connection.

   Not bundled by Vite: vite.config.js reads this file at build time, fills
   in VERSION and PRECACHE (every file the build wrote), and emits it as
   dist/sw.js. Registered from src/lib/serviceWorker.js, production only.

     pages     network first, so an online visitor always gets the latest
               page; the copy is saved, and served when the network fails.
               A page never saved falls back to the home page's shell, which
               routes by URL and renders the page, or its offline skeleton.
     /assets/  cache first: their names carry a content hash, so a saved
               copy can never be stale
     the rest  images, fonts: served from the cache at once and refreshed
               in the background (stale while revalidate)
     video     never touched: streamed from the network

   Each build has its own cache; the old one is deleted when the new worker
   takes over, so a deploy never leaves a visitor on old code. */
const VERSION = '__VERSION__'
const PRECACHE = __PRECACHE__
const CACHE = 'sc-' + VERSION
const RUNTIME = 'sc-runtime'
const scope = self.registration.scope
const abs = (p) => new URL(p, scope).href

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => Promise.allSettled(PRECACHE.map((p) => c.add(abs(p)))))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k.startsWith('sc-') && k !== CACHE && k !== RUNTIME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

/* one key per page however it was asked for: no query, no hash, and a
   trailing slash on a directory URL */
function pageKey(u) {
  const url = new URL(u)
  url.search = ''; url.hash = ''
  if (!/\.[a-z0-9]+$/i.test(url.pathname) && !url.pathname.endsWith('/')) url.pathname += '/'
  return url.href
}

/* A saved file is the same file whoever asks: the page's module scripts are
   requested with an Origin header the install step did not send, and a
   server that answers with Vary: Origin would otherwise never match. */
const ANY = { ignoreVary: true }
const keep = (res) => res && res.ok && (res.type === 'basic' || res.type === 'cors')

async function page(req) {
  const key = pageKey(req.url)
  try {
    const res = await fetch(req)
    if (keep(res)) { const c = await caches.open(RUNTIME); c.put(key, res.clone()) }
    return res
  } catch {
    return (await caches.match(key, ANY)) || (await caches.match(abs('./'), ANY)) ||
      new Response('<!doctype html><meta charset="utf-8"><title>Offline</title><p>You are offline.</p>',
        { headers: { 'Content-Type': 'text/html; charset=utf-8' } })
  }
}

async function cacheFirst(req) {
  const hit = await caches.match(req, ANY)
  if (hit) return hit
  const res = await fetch(req)
  if (keep(res)) { const c = await caches.open(RUNTIME); c.put(req, res.clone()) }
  return res
}

async function revalidate(req, ev) {
  const hit = await caches.match(req, ANY)
  const net = fetch(req).then(async (res) => {
    if (keep(res) || res.type === 'opaque') { const c = await caches.open(RUNTIME); await c.put(req, res.clone()) }
    return res
  })
  if (hit) { ev.waitUntil(net.catch(() => {})); return hit }
  return net
}

self.addEventListener('fetch', (e) => {
  const req = e.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  // video is asked for in byte ranges, and a partial answer cannot be cached:
  // it goes straight to the network
  if (req.headers.has('range') || /\.mp4$/.test(url.pathname)) return
  if (req.mode === 'navigate') { e.respondWith(page(req)); return }
  if (url.origin === self.location.origin) {
    if (url.pathname.endsWith('/sw.js')) return
    e.respondWith(url.pathname.includes('/assets/') ? cacheFirst(req) : revalidate(req, e))
    return
  }
  if (/(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) e.respondWith(revalidate(req, e))
})
