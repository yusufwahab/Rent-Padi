import { Link } from 'react-router-dom'
import { Logo } from '@/components/Logo'
import { site } from '@/config/site'

const svg = (d: string) => (
  <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true">
    <path d={d} />
  </svg>
)
const social = [
  {
    key: 'facebook',
    label: 'Facebook',
    icon: svg(
      'M13.5 21v-8h2.7l.4-3.2h-3.1V7.9c0-.9.3-1.5 1.6-1.5h1.7V3.5c-.3 0-1.3-.1-2.4-.1-2.4 0-4.1 1.5-4.1 4.2v2.3H7.5V13h2.8v8h3.2z',
    ),
  },
  {
    key: 'instagram',
    label: 'Instagram',
    icon: svg(
      'M7.8 2h8.4A5.8 5.8 0 0 1 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8A5.8 5.8 0 0 1 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2zm-.2 2A3.6 3.6 0 0 0 4 7.6v8.8A3.6 3.6 0 0 0 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6A3.6 3.6 0 0 0 16.4 4H7.6zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6zm5.3-3.2a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4z',
    ),
  },
  {
    key: 'x',
    label: 'X (Twitter)',
    icon: svg(
      'M17.8 3h3.1l-6.8 7.7L22 21h-6.2l-4.9-6.4L5.3 21H2.2l7.3-8.3L2 3h6.3l4.4 5.8L17.8 3zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5z',
    ),
  },
  {
    key: 'linkedin',
    label: 'LinkedIn',
    icon: svg(
      'M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.5h4V21H3V9.5zm6.5 0h3.8v1.6h.1c.5-1 1.8-1.9 3.7-1.9 4 0 4.7 2.6 4.7 6V21h-4v-5.1c0-1.2 0-2.8-1.7-2.8s-2 1.3-2 2.700V21h-4V9.5z',
    ),
  },
] as const

export function Footer() {
  const links = social.filter((s) => site.socials[s.key])
  const col = 'flex flex-col gap-2.5 text-[15px] text-white/80'
  return (
    <footer className="bg-navy text-white">
      <div className="container-page grid gap-10 py-12 md:grid-cols-[1.5fr_1fr_1fr]">
        <div className="space-y-4">
          <Logo tone="navy" height={44} />
          <p className="max-w-xs text-[15px] text-white/80">{site.tagline}</p>
          {links.length > 0 && (
            <ul className="flex gap-2">
              {links.map(({ key, label, icon }) => (
                <li key={key}>
                  <a
                    href={site.socials[key]}
                    target="_blank"
                    rel="noreferrer noopener"
                    aria-label={label}
                    className="flex size-11 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
                  >
                    {icon}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
        <nav aria-label="Quick links">
          <h2 className="mb-3 text-base font-semibold text-white">Quick Links</h2>
          <ul className={col}>
            <li>
              <Link className="hover:text-white" to="/home">
                Home
              </Link>
            </li>
            <li>
              <Link className="hover:text-white" to="/properties">
                Properties
              </Link>
            </li>
            <li>
              <Link className="hover:text-white" to="/agents">
                Agents
              </Link>
            </li>
            <li>
              <Link className="hover:text-white" to="/signup">
                Get Started
              </Link>
            </li>
          </ul>
        </nav>
        <nav aria-label="Company">
          <h2 className="mb-3 text-base font-semibold text-white">Company</h2>
          <ul className={col}>
            <li>
              <Link className="hover:text-white" to="/about">
                About us
              </Link>
            </li>
            <li>
              <Link className="hover:text-white" to="/contact">
                Contact us
              </Link>
            </li>
            <li>
              <Link className="hover:text-white" to="/faqs">
                FAQs
              </Link>
            </li>
            <li>
              <Link className="hover:text-white" to="/privacy">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link className="hover:text-white" to="/terms">
                Terms of Service
              </Link>
            </li>
          </ul>
        </nav>
      </div>
      <div className="border-t border-white/15">
        <p className="container-page py-5 text-sm text-white/70">
          © {new Date().getFullYear()} Rentpadi. All rights reserved.
        </p>
      </div>
    </footer>
  )
}
