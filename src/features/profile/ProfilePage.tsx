import { Link, useNavigate } from 'react-router-dom'
import {
  Bookmark,
  CalendarCheck,
  ChevronRight,
  CircleHelp,
  Info,
  LayoutList,
  LogOut,
  Pencil,
  Shield,
  ShieldCheck,
  UserRound,
  Inbox,
} from 'lucide-react'
import type { ComponentType } from 'react'
import { Avatar } from '@/components/ui/Avatar'
import { useRefreshSession, useSession } from '@/app/session'
import { fullName } from '@/lib/format'
import { services } from '@/services'
import { useTitle } from '@/lib/useTitle'

type Row = {
  to?: string
  label: string
  hint?: string
  Icon: ComponentType<{ className?: string }>
  onClick?: () => void
  danger?: boolean
}

function RowList({ rows, label }: { rows: Row[]; label: string }) {
  return (
    <ul
      aria-label={label}
      className="divide-y divide-border overflow-hidden rounded-card bg-white shadow-card"
    >
      {rows.map(({ to, label: l, hint, Icon, onClick, danger }) => {
        const body = (
          <>
            <span
              className={`flex size-10 shrink-0 items-center justify-center rounded-full ${danger ? 'bg-red-50 text-danger' : 'bg-band text-navy'}`}
            >
              <Icon className="size-5" aria-hidden />
            </span>
            <span className="min-w-0 flex-1 text-left">
              <span className="block text-[15px] font-medium">{l}</span>
              {hint && <span className="block text-sm text-muted">{hint}</span>}
            </span>
            {!danger && <ChevronRight className="size-5 text-muted" aria-hidden />}
          </>
        )
        const cls = 'flex min-h-16 w-full items-center gap-3 px-4 py-3 hover:bg-band/50'
        return (
          <li key={l}>
            {to ? (
              <Link to={to} className={cls}>
                {body}
              </Link>
            ) : (
              <button type="button" onClick={onClick} className={cls}>
                {body}
              </button>
            )}
          </li>
        )
      })}
    </ul>
  )
}

export default function ProfilePage() {
  useTitle('Profile')
  const { user } = useSession()
  const navigate = useNavigate()
  const refresh = useRefreshSession()
  if (!user) return null
  const name = fullName(user)
  const account: Row[] = [
    {
      to: '/profile/edit',
      label: 'My Account',
      hint: 'Make changes to your account',
      Icon: UserRound,
    },
    { to: '/saved', label: 'Saved Property', hint: 'Homes you have saved', Icon: Bookmark },
    { to: '/profile/security', label: 'Security', hint: 'Change your password', Icon: ShieldCheck },
    {
      to: '/inspections',
      label: 'My inspections',
      hint: 'Requests you have made',
      Icon: CalendarCheck,
    },
  ]
  if (user.role === 'agent') {
    account.push(
      {
        to: '/agent/listings',
        label: 'My listings',
        hint: 'Create and manage your homes',
        Icon: LayoutList,
      },
      {
        to: '/agent/inspections',
        label: 'Inspection requests',
        hint: 'Respond to renters',
        Icon: Inbox,
      },
    )
  }
  if (user.role === 'admin')
    account.push({
      to: '/admin',
      label: 'Admin review',
      hint: 'Approve listings and agents',
      Icon: Shield,
    })
  account.push({
    label: 'Log out',
    Icon: LogOut,
    danger: true,
    onClick: async () => {
      await services.auth.logout()
      await refresh(null)
      navigate('/login')
    },
  })
  return (
    <div className="container-page max-w-2xl space-y-6 pb-8 pt-5 lg:py-10">
      <h1 className="text-xl font-bold text-navy lg:text-3xl">Profile</h1>
      <section
        aria-label="Your details"
        className="flex items-center gap-4 rounded-card bg-navy p-5 text-white"
      >
        <Avatar name={name} size={64} className="bg-white !text-navy" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-lg font-semibold">{name}</p>
          <p className="truncate text-sm text-white/80">@{user.username}</p>
        </div>
        <Link
          to="/profile/edit"
          aria-label="Edit profile"
          className="flex size-11 items-center justify-center rounded-full bg-white/15 hover:bg-white/25"
        >
          <Pencil className="size-5" aria-hidden />
        </Link>
      </section>
      <RowList rows={account} label="Account" />
      <section aria-labelledby="more-h">
        <h2 id="more-h" className="mb-2 text-base font-semibold">
          More
        </h2>
        <RowList
          label="More"
          rows={[
            { to: '/faqs', label: 'Help & Support', Icon: CircleHelp },
            { to: '/about', label: 'About App', Icon: Info },
          ]}
        />
      </section>
    </div>
  )
}
