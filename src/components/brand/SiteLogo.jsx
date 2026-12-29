/* The site's own logo: the emblem and the wordmark, linking home. */
import { BRAND } from '@/config/site'
import { BASE } from '@/lib/links'
import { Emblem } from '@/components/brand/Emblem'

export function SiteLogo({ className = '' }) {
  return (
    <a className={('logo ' + className).trim()} href={BASE} aria-label={`${BRAND} — home`}>
      <Emblem />
      <span className="logo-txt">
        <b>SphereCode</b>
        <span>Solutions</span>
      </span>
    </a>
  )
}
