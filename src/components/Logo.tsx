import { Link } from 'react-router-dom'
import onLight from '@/assets/images/logo-on-light.webp'
import onNavy from '@/assets/images/logo-on-navy.webp'

export function Logo({
  tone = 'light',
  height = 40,
}: {
  tone?: 'light' | 'navy'
  height?: number
}) {
  const w = Math.round(height * (600 / 241))
  return (
    <Link to="/home" aria-label="Rentpadi home" className="inline-flex shrink-0">
      <img
        src={tone === 'light' ? onLight : onNavy}
        alt="Rentpadi Real Estate"
        width={w}
        height={height}
        style={{ height, width: 'auto' }}
      />
    </Link>
  )
}
