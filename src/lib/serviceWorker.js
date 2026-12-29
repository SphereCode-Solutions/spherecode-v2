/* Registers the offline service worker (src/service-worker/sw.template.js)
   once the page has loaded, so it never competes with the first paint.
   Production builds only: in development it would serve stale files. */
export function registerServiceWorker() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(import.meta.env.BASE_URL + 'sw.js').catch(() => {})
  })
}
