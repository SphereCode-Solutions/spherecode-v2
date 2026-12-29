import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { PAGES, ROUTED } from './src/config/pages.js'

const root = dirname(fileURLToPath(import.meta.url))

/* Every src/data/*.json carries notes to whoever edits it next — why a figure is
   there, what still needs confirming, what must never be said. Vite imports
   the file whole, so some of those notes were surviving into the production
   bundle, readable by anyone who opened it: the owner's pricing confirmation,
   and an instruction to never call the AI a chatbot.
   They belong in the repository, not in the browser. This strips any key whose
   name starts with an underscore from data JSON, at build time only, so the
   notes stay exactly where they are useful and ship nowhere. */
const stripNotes = () => ({
  name: 'strip-data-notes',
  enforce: 'pre',
  /* load, not transform: this hands back JSON text, so Vite's own json plugin
     still does the parsing. A transform here would return JS that that plugin
     would then try to JSON.parse, which is how the first attempt broke. */
  load(id) {
    const file = id.split('?')[0]
    if (!/\/data\/[^/]+\.json$/.test(file)) return null
    const prune = (v) =>
      Array.isArray(v) ? v.map(prune)
        : v && typeof v === 'object'
          ? Object.fromEntries(Object.entries(v)
              .filter(([k]) => !k.startsWith('_')).map(([k, x]) => [k, prune(x)]))
          : v
    return JSON.stringify(prune(JSON.parse(readFileSync(file, 'utf8'))))
  },
})

/* The offline service worker (src/service-worker/sw.template.js), written
   into the build with this build's file list and a version taken from their
   contents, so every deploy gets a fresh cache and nothing stale survives it.
   Pages are listed by their directory URL (about/ for about/index.html). A
   few pictures most pages show are saved up front; the rest as they are seen. */
const PRECACHE_IMAGES = ['images/favicon-256.png', 'images/shot-surkhab-960.jpg',
  'images/shot-fahhm-960.jpg', 'images/shot-clinic-960.jpg', 'images/property-night.jpg']
const serviceWorker = () => ({
  name: 'service-worker',
  apply: 'build',
  enforce: 'post',   // after Vite has added the HTML pages to the bundle
  generateBundle(_, bundle) {
    const files = Object.keys(bundle).filter((f) => !f.endsWith('.map')).sort()
    const hash = createHash('sha1')
    for (const f of files) hash.update(f).update(bundle[f].code || bundle[f].source || '')
    const urls = files.map((f) => (f === 'index.html' ? './' : f.replace(/index\.html$/, '')))
    const source = readFileSync(resolve(root, 'src/service-worker/sw.template.js'), 'utf8')
      .replace("'__VERSION__'", JSON.stringify(hash.digest('hex').slice(0, 12)))
      .replace('__PRECACHE__', JSON.stringify([...urls, ...PRECACHE_IMAGES]))
    this.emitFile({ type: 'asset', fileName: 'sw.js', source })
  },
})

export default defineConfig(({ command }) => ({
  plugins: [react(), ...(command === 'build' ? [stripNotes(), serviceWorker()] : [])],
  resolve: { alias: { '@': resolve(root, 'src') } },
  base: command === 'build' ? (process.env.VITE_BASE || '/') : '/',
  server: { host: true, port: 5173 },
  build: {
    // one HTML entry per URL, written by scripts/gen-pages.mjs before the build
    rollupOptions: {
      input: {
        main: resolve(root, 'index.html'),
        ...Object.fromEntries(ROUTED.map((k) => [k, resolve(root, `${PAGES[k].slug}/index.html`)])),
      },
    },
  },
}))
