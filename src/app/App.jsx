import { lazy } from 'react'
import { PageBoundary } from '@/app/PageBoundary'

/* Static multi-page build: each URL is a real HTML file, so routing here
   only picks which component hydrates into it. Each page is its own chunk,
   so a visitor downloads the code for the page they are on (and the shared
   shell), not all nine. The loader in index.html covers the moment it
   takes to arrive. */
const Home = lazy(() => import('@/pages/Home.jsx'))
const ROUTES = [
  [/\/ecommerce\/?$/, lazy(() => import('@/pages/Ecommerce.jsx'))],
  [/\/property-management\/?$/, lazy(() => import('@/pages/Property.jsx'))],
  [/\/pilot\/?$/, lazy(() => import('@/pages/Pilot.jsx'))],
  [/\/about\/?$/, lazy(() => import('@/pages/About.jsx'))],
  [/\/contact\/?$/, lazy(() => import('@/pages/Contact.jsx'))],
  [/\/work\/?$/, lazy(() => import('@/pages/Work.jsx'))],
  [/\/software\/?$/, lazy(() => import('@/pages/Software.jsx'))],
  [/\/privacy\/?$/, lazy(() => import('@/pages/Legal.jsx').then((m) => ({ default: m.Privacy })))],
  [/\/terms\/?$/, lazy(() => import('@/pages/Legal.jsx').then((m) => ({ default: m.Terms })))],
]

export default function App() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/'
  const hit = ROUTES.find(([re]) => re.test(path))
  const View = hit ? hit[1] : Home
  return <PageBoundary><View /></PageBoundary>
}
