import { BRAND, EMAIL, PHONE, OFFICES, SOCIAL } from '@/config/site'
import { BASE, href, bookHref, bookAttrs } from '@/lib/links'
import { IArrow, IInstagram, ILinkedIn, IFacebook } from '@/components/icons/Icons'
import { Clock } from '@/components/layout/Clock'
import { FootArch } from '@/components/layout/footer/FootArch'
import useNow from '@/hooks/useNow'

const SOCIAL_ICON = { instagram: IInstagram, linkedin: ILinkedIn, facebook: IFacebook }

/* pages whose last section is white, not --ground: the horizon stands on it */
const PAPER = ['pilot', 'privacy', 'terms']

/* The sign-off, one screen of night. The horizon brings it in; then each
   page's own closing line with the one action beside it, the index, and the
   name going down behind the lit edge of the sphere (styles/15-frame.css). */
export function Footer({ current }) {
  const now = useNow(10000)
  const braid = current === 'ecommerce'
  return (
    <footer className={'ft' + (PAPER.includes(current) ? ' ft--paper' : '')}>
      <FootArch />
      {/* night, as the bar sees it: from half way down the edge (useNight) */}
      <i className="ft-night" data-night aria-hidden="true" />
      <div className="ft-in">
        <div className="wrap ft-top">
          <p className={'ft-motto' + (current === 'home' ? ' ft-motto--two' : '')}>
            {current === 'home'
              ? <>Somebody is awake. <span>It may as well be us.</span></>
              : braid
                ? <>Your store is open. <span>So is the desk.</span></>
                : <>The queue doesn&rsquo;t close <span>when you do.</span></>}
          </p>
          <div className="ft-act">
            <p>Outsourced customer support for ecommerce brands and property management
              companies, and the software several of them run on. Trained and managed by SphereCode, in our
              own offices, working inside your tools.</p>
            <a className="btn" href={bookHref()} {...bookAttrs()}>Book a 15-minute call <IArrow /></a>
          </div>
        </div>

        <nav className="wrap ft-nav" aria-label="Footer">
          <div>
            <h3>What we do</h3>
            <ul>
              <li><a href={href('ecommerce')}>Ecommerce &amp; Shopify</a></li>
              <li><a href={href('property')}>Property management</a></li>
              <li><a href={href('software')}>Software development</a></li>
              <li><a href={href('pilot')}>Pilot week</a></li>
            </ul>
          </div>
          <div>
            <h3>Company</h3>
            <ul>
              <li><a href={BASE}>Home</a></li>
              <li><a href={href('work')}>Work</a></li>
              <li><a href={href('about')}>About</a></li>
              <li><a href={href('contact')}>Contact</a></li>
            </ul>
          </div>
          <div>
            <h3>Reach us</h3>
            <ul>
              <li><a href={`mailto:${EMAIL}`}>{EMAIL}</a></li>
              <li><a href={`tel:${PHONE.replace(/\s/g, '')}`}>{PHONE}</a></li>
              <li>{OFFICES.map((o) => o.city).join(', ')}</li>
            </ul>
          </div>
          <div className="ft-times" aria-hidden="true">
            <Clock label="Islamabad desk" tz="Asia/Karachi" now={now} />
            <Clock label="Your time" now={now} />
            <span className="clk"><span className="clk-l">Cover</span><span className="clk-t">24/7</span></span>
          </div>
        </nav>

        <div className="ft-set">
          {/* drawn as SVG and stretched with textLength, so the name spans
              the content edge to edge at any size */}
          <div className="wrap ft-mark" aria-hidden="true">
            <svg viewBox="0 0 1000 158" focusable="false">
              <defs>
                <linearGradient id="ft-mark-g" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#FFFFFF" />
                  <stop offset="1" stopColor="#A79CF6" />
                </linearGradient>
              </defs>
              <text x="-6" y="150" textLength="1010" lengthAdjust="spacing">SphereCode</text>
            </svg>
          </div>
          <i className="ft-limb" aria-hidden="true" />
          <div className="wrap ft-base">
            <span>&copy; {new Date().getFullYear()} {BRAND}</span>
            <ul>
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
            <span><a href={href('privacy')}>Privacy</a><a href={href('terms')}>Terms</a></span>
          </div>
        </div>
      </div>
    </footer>
  )
}
