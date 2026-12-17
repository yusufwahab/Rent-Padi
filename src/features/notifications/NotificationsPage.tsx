import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Bell } from 'lucide-react'
import { services } from '@/services'
import { PageHeader } from '@/components/PageHeader'
import { Button } from '@/components/ui/Button'
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/States'
import { relativeTime } from '@/lib/format'
import { cn } from '@/lib/cn'
import { useTitle } from '@/lib/useTitle'

export default function NotificationsPage() {
  useTitle('Notifications')
  const qc = useQueryClient()
  const q = useQuery({ queryKey: ['notifications', 'list'], queryFn: services.notifications.list })
  const markAll = useMutation({
    mutationFn: services.notifications.markAllRead,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }),
  })
  const hasUnread = q.data?.some((n) => !n.readAt)
  return (
    <div className="container-page max-w-3xl py-5 lg:py-10">
      <PageHeader
        title="Notifications"
        back="/home"
        action={
          hasUnread ? (
            <Button
              variant="outline"
              size="sm"
              onClick={() => markAll.mutate()}
              loading={markAll.isPending}
            >
              Mark all read
            </Button>
          ) : undefined
        }
      />
      {q.isError ? (
        <ErrorState onRetry={() => q.refetch()} />
      ) : q.isPending ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-20" />
          ))}
        </div>
      ) : q.data.length === 0 ? (
        <EmptyState
          icon={<Bell className="size-6" aria-hidden />}
          title="You’re all caught up"
          body="Updates about messages, inspections and listings show up here."
          action={{ label: 'Browse homes', to: '/properties' }}
        />
      ) : (
        <ul className="space-y-3">
          {q.data.map((n) => {
            const inner = (
              <>
                <div className="flex items-start justify-between gap-3">
                  <p className="font-semibold">{n.payload.title}</p>
                  {!n.readAt && (
                    <span
                      className="mt-2 size-2.5 shrink-0 rounded-full bg-orange"
                      role="img"
                      aria-label="Unread"
                    />
                  )}
                </div>
                <p className="text-sm text-muted">{n.payload.body}</p>
                <p className="mt-1 text-xs text-muted">{relativeTime(n.createdAt)}</p>
              </>
            )
            const cls = cn(
              'block rounded-card bg-white p-4 shadow-card',
              !n.readAt && 'ring-1 ring-orange/40',
            )
            return (
              <li key={n.id}>
                {n.payload.href ? (
                  <Link to={n.payload.href} className={cls}>
                    {inner}
                  </Link>
                ) : (
                  <div className={cls}>{inner}</div>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
