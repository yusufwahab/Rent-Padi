import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { services } from '@/services'
import { Avatar } from '@/components/ui/Avatar'
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/States'
import { relativeTime } from '@/lib/format'
import { cn } from '@/lib/cn'
import { useSession } from '@/app/session'

export function ConversationList({ activeId }: { activeId?: string }) {
  const { user } = useSession()
  const q = useQuery({
    queryKey: ['messages', 'conversations'],
    queryFn: services.messages.conversations,
    refetchInterval: 5000,
  })
  return (
    <div>
      <h1 className="sticky top-0 z-10 border-b border-border bg-white px-5 py-4 text-xl font-bold text-navy">
        Messages
      </h1>
      {q.isError ? (
        <div className="p-4">
          <ErrorState onRetry={() => q.refetch()} />
        </div>
      ) : q.isPending ? (
        <div className="space-y-3 p-4">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-16" />
          ))}
        </div>
      ) : q.data.length === 0 ? (
        <div className="p-4">
          <EmptyState
            title="No messages yet"
            body="Open a property and tap Message to start a conversation with the agent."
            action={{ label: 'Browse homes', to: '/properties' }}
          />
        </div>
      ) : (
        <ul>
          {q.data.map((c) => {
            const last = c.lastMessage
            const preview = last
              ? last.deletedAt
                ? 'Message deleted'
                : last.body || 'Photo'
              : 'No messages yet'
            return (
              <li key={c.id}>
                <Link
                  to={`/messages/${c.id}`}
                  aria-current={c.id === activeId ? 'page' : undefined}
                  className={cn(
                    'flex gap-3 border-b border-border px-5 py-4 hover:bg-band/60',
                    c.id === activeId && 'bg-band',
                  )}
                >
                  <Avatar name={c.counterpart.name} size={48} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="truncate font-semibold">{c.counterpart.name}</p>
                      {last && (
                        <time dateTime={last.createdAt} className="shrink-0 text-xs text-muted">
                          {relativeTime(last.createdAt)}
                        </time>
                      )}
                    </div>
                    <p className="truncate text-sm text-muted">{c.property.title}</p>
                    <div className="flex items-center justify-between gap-2">
                      <p
                        className={cn(
                          'truncate text-sm',
                          c.unread ? 'font-semibold text-ink' : 'text-muted',
                        )}
                      >
                        {last?.senderId === user?.id ? 'You: ' : ''}
                        {preview}
                      </p>
                      {c.unread > 0 && (
                        <span className="flex min-w-5 items-center justify-center rounded-full bg-navy px-1.5 text-xs font-semibold text-white">
                          <span aria-hidden>{c.unread}</span>
                          <span className="sr-only">{c.unread} unread</span>
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
