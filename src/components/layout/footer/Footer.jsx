import { BRAND, EMAIL, PHONE, OFFICES, SOCIAL } from '@/config/site'
import { BASE, href, bookHref, bookAttrs } from '@/lib/links'
import { IArrow, IInstagram, ILinkedIn, IFacebook } from '@/components/icons/Icons'
import { Clock } from '@/components/layout/Clock'
import { Deck } from '@/components/layout/footer/Deck'
import { FootArch } from '@/components/layout/footer/FootArch'
import useNow from '@/hooks/useNow'

const SOCIAL_ICON = { instagram: IInstagram, linkedin: ILinkedIn, facebook: IFacebook }

/* Built on Averlo's sign-off, in the emblem's colours. The arch overlay
   turns the page to night on the way in; then each page's own closing
   line, what the company is, the desk's clocks, the index, and the work. */
export function Footer({ current }) {
  const now = useNow(10000)
  const braid = current === 'ecommerce'
  return (
    <footer className="ft">
      <FootArch />
      <i className="ft-glow" aria-hidden="true" />
      <div className="ft-in">
        {/* the name, as a faint wordmark behind the footer; drawn as SVG and
            stretched to the content width with textLength, so it spans
            edge to edge at any size */}
        <div className="ft-mark" aria-hidden="true">
          <div className="wrap">
            <svg viewBox="0 0 1000 196" focusable="false">
              <defs>
                <linearGradient id="ft-mark-g" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#CFCAF4" stopOpacity=".16" />
                  <stop offset=".75" stopColor="#7367D4" stopOpacity=".07" />
                  <stop offset="1" stopColor="#7367D4" stopOpacity="0" />
                </linearGradient>
              </defs>
              <text x="0" y="150" textLength="1000" lengthAdjust="spacing">SphereCode</text>
            </svg>
          </div>
        </div>
        <div className="wrap">
          <div className="ft-top">
            <div className="ft-say">
              <p className="ft-motto">
                {current === 'home'
                  ? <>Somebody is awake. <span>It may as well be us.</span></>
                  : braid
                    ? <>Your store is open. <span>So is the desk.</span></>
                    : <>The queue doesn&rsquo;t close <span>when you do.</span></>}
              </p>
              <p className="ft-about">Outsourced customer support for ecommerce brands and property management
                companies, and the software several of them run on. Trained and managed by SphereCode, in our
                own offices, working inside your tools.</p>
              <div className="ft-times" aria-hidden="true">
                <Clock label="Islamabad desk" tz="Asia/Karachi" now={now} />
                <Clock label="Your time" now={now} />
                <span className="clk mono"><span className="clk-l">Cover</span><span className="clk-t">24/7</span></span>
              </div>
            </div>
            <nav className="ft-nav" aria-label="Footer">
              {/* "What we do", not "Industries": development is a service,
                  and it is not an industry we answer for */}
              <div>
                <h3 className="mono">What we do</h3>
                <ul>
                  <li><a href={href('ecommerce')}>Ecommerce &amp; Shopify support</a></li>
                  <li><a href={href('property')}>Property management support</a></li>
                  <li><a href={href('software')}>Software development</a></li>
                  <li><a href={href('pilot')}>Pilot week</a></li>
                </ul>
              </div>
              <div>
                <h3 className="mono">Company</h3>
                <ul>
                  <li><a href={BASE}>Home</a></li>
                  <li><a href={href('work')}>Work</a></li>
                  <li><a href={href('about')}>About</a></li>
                  <li><a href={href('contact')}>Contact</a></li>
                  <li><a href={bookHref()} {...bookAttrs()}>Book a call <IArrow size={14} /></a></li>
                </ul>
              </div>
            </nav>
            <div className="ft-deck"><Deck /></div>
          </div>

          <div className="ft-cta">
            <a className="btn btn--onband" href={bookHref()} {...bookAttrs()}>
              Book a 15-minute call <IArrow />
            </a>
          </div>

          <div className="ft-base">
            <div className="ft-contact">
              <span className="mono">Contact us</span>
              <a className="ft-mail" href={`mailto:${EMAIL}`}>{EMAIL}</a>
              <span>
                <a href={`tel:${PHONE.replace(/\s/g, '')}`}>{PHONE}</a>
                {' · '}{OFFICES.map((o) => o.city).join(', ')}
              </span>
            </div>
            <ul className="ft-social">
              {SOCIAL.map(({ key, name, url }) => {
                const Mark = SOCIAL_ICON[key]
                return (
                  <li key={key}>
                    <a href={url} target="_blank" rel="noopener noreferrer">
                      <Mark size={18} />
                      <span className="sr">{name}, opens in a new tab</span>
                    </a>
                  </li>
                )
              })}
            </ul>
            <div className="ft-legal">
              <span><a href={href('privacy')}>Privacy</a><a href={href('terms')}>Terms</a></span>
              <span>&copy; {new Date().getFullYear()} {BRAND}</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
