import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useSession } from './session'
import type { Role } from '@/types'
import { PageFallback } from './layouts'
import { EmptyState } from '@/components/ui/States'
import { ShieldAlert } from 'lucide-react'

export function RequireAuth({ roles }: { roles?: Role[] }) {
  const { user, loading } = useSession()
  const location = useLocation()
  if (loading) return <PageFallback />
  if (!user) {
    return (
      <Navigate
        to={`/login?redirect=${encodeURIComponent(location.pathname + location.search)}`}
        replace
      />
    )
  }
  if (roles && !roles.includes(user.role)) {
    return (
      <div className="container-page py-12">
        <EmptyState
          icon={<ShieldAlert className="size-6" aria-hidden />}
          title="You don’t have access to this page"
          body={
            user.role === 'renter'
              ? 'This area is for approved agents and landlords. You can request agent access when you sign up.'
              : 'Switch to the right account to see this page.'
          }
          action={{ label: 'Back to home', to: '/home' }}
        />
      </div>
    )
  }
  return <Outlet />
}
