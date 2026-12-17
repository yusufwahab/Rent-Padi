export const mainLinks = [
  { to: '/home', label: 'Home' },
  { to: '/about', label: 'About us' },
  { to: '/properties', label: 'Properties' },
  { to: '/agents', label: 'Agents' },
  { to: '/contact', label: 'Contact us' },
]

/** Which bottom-nav tab owns a path, so the current section is highlighted (not always Home). */
export type Tab = 'home' | 'search' | 'saved' | 'profile'
export function tabFor(pathname: string): Tab | null {
  if (pathname === '/home') return 'home'
  if (pathname.startsWith('/properties') || pathname.startsWith('/agents')) return 'search'
  if (pathname.startsWith('/saved')) return 'saved'
  if (/^\/(profile|inspections|agent|admin|notifications)/.test(pathname)) return 'profile'
  return null
}
