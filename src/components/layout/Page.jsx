import { useEffect } from 'react'
import { Footer } from '@/components/layout/footer/Footer'
import { Header } from '@/components/layout/header/Header'
import { useFx } from '@/motion/useFx'

/* One accent per industry. Page() writes it to <html data-acc>, which is where
   the stylesheet reads --acc-rgb from — so a whole page re-skins in one line. */
const ACCENTS = { ecommerce: 'ecommerce', property: 'property' }

/* Every page: the skip link, the bar, the main column and the footer, and
   the page-wide motion (useFx). */
export function Page({ current, accent, overlay = false, children }) {
  useEffect(() => {
    const a = ACCENTS[accent] || ACCENTS[current]
    const root = document.documentElement
    if (a) root.setAttribute('data-acc', a)
    else root.removeAttribute('data-acc')
  }, [accent, current])

  /* lets the announcement band match the cover it now sits on top of */
  useEffect(() => {
    const root = document.documentElement
    if (overlay) root.setAttribute('data-oncover', '')
    else root.removeAttribute('data-oncover')
    return () => root.removeAttribute('data-oncover')
  }, [overlay])

  useFx()

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Header current={current} />
      <main id="main">{children}</main>
      <Footer current={current} />
    </>
  )
}
