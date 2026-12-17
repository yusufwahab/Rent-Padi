import { Suspense, lazy } from 'react'
import {
  Link,
  NavLink,
  Outlet,
  ScrollRestoration,
  useLocation,
  useMatches,
  useNavigate,
} from 'react-router-dom'
import * as Menu from '@radix-ui/react-dropdown-menu'
import {
  Bell,
  Bookmark,
  Home,
  MessageCircle,
  Menu as MenuIcon,
  Search,
  User as UserIcon,
  LogOut,
  ChevronDown,
  LayoutList,
  Shield,
  CalendarCheck,
} from 'lucide-react'
import { useState } from 'react'
import { Logo } from '@/components/Logo'
import { Avatar } from '@/components/ui/Avatar'
import { Dialog } from '@/components/ui/Dialog'
import { LinkButton } from '@/components/ui/Button'
import { Skeleton } from '@/components/ui/States'
import { cn } from '@/lib/cn'
import { fullName } from '@/lib/format'
import { site } from '@/config/site'
import { useNotificationCount, useUnread } from '@/lib/queries'
import { services } from '@/services'
import { useRefreshSession, useSession } from './session'
import { mainLinks, tabFor } from './nav'
import { Footer } from './Footer'
const DemoPanel = lazy(() => import('./DemoPanel'))
const InstallPrompt = lazy(() => import('./InstallPrompt'))

interface Handle {
  mobileHeader?: boolean
  bottomNav?: boolean
  footerOnMobile?: boolean
}

function useHandle(): Handle {
  const matches = useMatches()
  return (matches[matches.length - 1]?.handle as Handle | undefined) ?? {}
}

function Badge({ n }: { n: number }) {
  if (!n) return null
  return (
    <span className="absolute -right-0.5 -top-0.5 flex min-w-[18px] items-center justify-center rounded-full bg-danger px-1 text-xs font-semibold leading-[18px] text-white">
      <span aria-hidden>{n > 9 ? '9+' : n}</span>
      <span className="sr-only">{n} unread</span>
    </span>
  )
}

export function IconLink({
  to,
  label,
  children,
  badge = 0,
}: {
  to: string
  label: string
  children: React.ReactNode
  badge?: number
}) {
  return (
    <Link
      to={to}
      aria-label={label}
      className="relative flex size-11 items-center justify-center rounded-full text-ink hover:bg-black/5"
    >
      {children}
      <Badge n={badge} />
    </Link>
  )
}

function AccountMenu() {
  const { user } = useSession()
  const navigate = useNavigate()
  const refresh = useRefreshSession()
  if (!user) return null
  const item =
    'flex min-h-10 cursor-pointer items-center gap-2 rounded-lg px-3 text-sm outline-none data-[highlighted]:bg-band'
  return (
    <Menu.Root>
      <Menu.Trigger
        className="flex min-h-11 items-center gap-2 rounded-full py-1 pl-1 pr-2 hover:bg-black/5"
        aria-label="Account menu"
      >
        <Avatar name={fullName(user)} size={36} />
        <span className="hidden text-sm font-medium xl:block">{user.firstName}</span>
        <ChevronDown className="size-4 text-muted" aria-hidden />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Content
          align="end"
          sideOffset={8}
          className="z-50 min-w-56 rounded-xl border border-border bg-white p-1.5 shadow-xl"
        >
          <div className="px-3 py-2">
            <p className="text-sm font-semibold">{fullName(user)}</p>
            <p className="text-sm capitalize text-muted">{user.role}</p>
          </div>
          <Menu.Separator className="my-1 h-px bg-border" />
          <Menu.Item className={item} onSelect={() => navigate('/profile')}>
            <UserIcon className="size-4" aria-hidden />
            Profile
          </Menu.Item>
          <Menu.Item className={item} onSelect={() => navigate('/saved')}>
            <Bookmark className="size-4" aria-hidden />
            Saved homes
          </Menu.Item>
          <Menu.Item className={item} onSelect={() => navigate('/inspections')}>
            <CalendarCheck className="size-4" aria-hidden />
            My inspections
          </Menu.Item>
          {user.role === 'agent' && (
            <Menu.Item className={item} onSelect={() => navigate('/agent/listings')}>
              <LayoutList className="size-4" aria-hidden />
              My listings
            </Menu.Item>
          )}
          {user.role === 'admin' && (
            <Menu.Item className={item} onSelect={() => navigate('/admin')}>
              <Shield className="size-4" aria-hidden />
              Admin review
            </Menu.Item>
          )}
          <Menu.Separator className="my-1 h-px bg-border" />
          <Menu.Item
            className={item}
            onSelect={async () => {
              await services.auth.logout()
              await refresh(null)
              navigate('/login')
            }}
          >
            <LogOut className="size-4" aria-hidden />
            Log out
          </Menu.Item>
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  )
}

function SiteHeader() {
  const { user } = useSession()
  const unread = useUnread().data ?? 0
  const notes = useNotificationCount().data ?? 0
  return (
    <header className="sticky top-0 z-40 hidden border-b border-border bg-white lg:block">
      <div className="container-page flex h-[72px] items-center gap-8">
        <Logo height={44} />
        <nav aria-label="Main" className="flex flex-1 items-center gap-1">
          {mainLinks.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                cn(
                  'rounded-lg px-3 py-2 text-[15px] font-medium text-ink hover:bg-band',
                  isActive &&
                    'text-navy underline decoration-orange decoration-2 underline-offset-8',
                )
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
        {user ? (
          <div className="flex items-center gap-1">
            <IconLink to="/saved" label="Saved homes">
              <Bookmark className="size-5" aria-hidden />
            </IconLink>
            <IconLink to="/notifications" label="Notifications" badge={notes}>
              <Bell className="size-5" aria-hidden />
            </IconLink>
            <IconLink to="/messages" label="Messages" badge={unread}>
              <MessageCircle className="size-5" aria-hidden />
            </IconLink>
            <AccountMenu />
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <LinkButton to="/login" variant="outline">
              Login
            </LinkButton>
            <LinkButton to="/signup">Get Started</LinkButton>
          </div>
        )}
      </div>
    </header>
  )
}

function ContactBar() {
  const { phone, email } = site.contact
  if (!phone && !email) return null
  return (
    <div className="bg-navy text-sm text-white">
      <div className="container-page flex min-h-10 flex-wrap items-center justify-between gap-x-6 gap-y-1 py-2">
        {phone && (
          <a href={`tel:${phone.replace(/\s/g, '')}`} className="hover:underline">
            {phone}
          </a>
        )}
        {email && (
          <a href={`mailto:${email}`} className="hover:underline">
            {email}
          </a>
        )}
      </div>
    </div>
  )
}

function MobileHeader({ menu }: { menu?: boolean }) {
  const { user } = useSession()
  const unread = useUnread().data ?? 0
  const notes = useNotificationCount().data ?? 0
  const [open, setOpen] = useState(false)
  return (
    <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-border bg-white px-4 lg:hidden">
      <Logo height={36} />
      <div className="flex items-center gap-1">
        {user && menu !== true && (
          <>
            <IconLink to="/notifications" label="Notifications" badge={notes}>
              <Bell className="size-5" aria-hidden />
            </IconLink>
            <IconLink to="/messages" label="Messages" badge={unread}>
              <MessageCircle className="size-5" aria-hidden />
            </IconLink>
          </>
        )}
        {menu && (
          <>
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              className="flex size-11 items-center justify-center rounded-full hover:bg-black/5"
            >
              <MenuIcon className="size-6" aria-hidden />
            </button>
            <Dialog open={open} onOpenChange={setOpen} title="Menu" variant="sheet">
              <nav aria-label="Mobile" className="flex flex-col gap-1 pb-2">
                {mainLinks.map((l) => (
                  <Link
                    key={l.to}
                    to={l.to}
                    onClick={() => setOpen(false)}
                    className="rounded-lg px-3 py-3 text-base font-medium hover:bg-band"
                  >
                    {l.label}
                  </Link>
                ))}
                <div className="mt-3 flex flex-col gap-3">
                  {user ? (
                    <LinkButton to="/home" onClick={() => setOpen(false)}>
                      Open the app
                    </LinkButton>
                  ) : (
                    <>
                      <LinkButton to="/login" variant="outline" onClick={() => setOpen(false)}>
                        Login
                      </LinkButton>
                      <LinkButton to="/signup" onClick={() => setOpen(false)}>
                        Get Started
                      </LinkButton>
                    </>
                  )}
                </div>
              </nav>
            </Dialog>
          </>
        )}
      </div>
    </header>
  )
}

function BottomNav() {
  const { pathname } = useLocation()
  const active = tabFor(pathname)
  const items = [
    { tab: 'home', to: '/home', label: 'Home', Icon: Home },
    { tab: 'search', to: '/properties', label: 'Search', Icon: Search },
    { tab: 'saved', to: '/saved', label: 'Saved', Icon: Bookmark },
    { tab: 'profile', to: '/profile', label: 'Profile', Icon: UserIcon },
  ] as const
  return (
    <nav
      aria-label="Primary"
      className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-border bg-white lg:hidden"
    >
      <ul className="mx-auto grid max-w-xl grid-cols-4">
        {items.map(({ tab, to, label, Icon }) => {
          const on = active === tab
          return (
            <li key={tab}>
              <Link
                to={to}
                aria-current={on ? 'page' : undefined}
                className={cn(
                  'flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-medium',
                  on ? 'text-orange-ink' : 'text-muted',
                )}
              >
                <Icon className={cn('size-6', on && 'text-orange')} aria-hidden />
                {label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

export function PageFallback() {
  return (
    <div className="container-page space-y-4 py-8" aria-busy="true" aria-label="Loading">
      <Skeleton className="h-8 w-1/3" />
      <Skeleton className="h-48 w-full" />
      <Skeleton className="h-48 w-full" />
    </div>
  )
}

export function RootLayout() {
  return (
    <>
      <a
        href="#main"
        className="sr-only z-[100] rounded bg-white px-4 py-2 focus:not-sr-only focus:fixed focus:left-2 focus:top-2"
      >
        Skip to content
      </a>
      <Outlet />
      <ScrollRestoration />
      <Suspense fallback={null}>
        <DemoPanel />
        <InstallPrompt />
      </Suspense>
    </>
  )
}

export function SiteLayout() {
  return (
    <div className="flex min-h-dvh flex-col">
      <ContactBar />
      <SiteHeader />
      <MobileHeader menu />
      <main id="main" className="flex-1">
        <Suspense fallback={<PageFallback />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </div>
  )
}

export function AppLayout() {
  const h = useHandle()
  const showMobileHeader = h.mobileHeader !== false
  const showBottom = h.bottomNav !== false
  return (
    <div className="flex min-h-dvh flex-col bg-cream lg:bg-white">
      <SiteHeader />
      {showMobileHeader && <MobileHeader />}
      <main id="main" className={cn('flex-1', showBottom && 'pb-20 lg:pb-0')}>
        <Suspense fallback={<PageFallback />}>
          <Outlet />
        </Suspense>
      </main>
      <div className={cn('hidden lg:block', h.footerOnMobile && 'block')}>
        <Footer />
      </div>
      {showBottom && <BottomNav />}
    </div>
  )
}

export function AuthLayout() {
  return (
    <div className="min-h-dvh bg-white lg:bg-surface">
      <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 py-6 lg:justify-center lg:py-10">
        <div className="mb-4 flex justify-center lg:mb-6">
          <Logo height={44} />
        </div>
        <main id="main" className="rounded-2xl lg:bg-white lg:p-8 lg:shadow-card">
          <Suspense fallback={<PageFallback />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  )
}
