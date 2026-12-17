import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { services } from '@/services'
import { Avatar } from '@/components/ui/Avatar'
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/States'
import { PageHeader } from '@/components/PageHeader'
import { useTitle } from '@/lib/useTitle'

export default function AgentsPage() {
  useTitle('Agents')
  const q = useQuery({ queryKey: ['agents'], queryFn: services.agent.directory })
  return (
    <div className="container-page py-5 lg:py-10">
      <PageHeader
        title="Agents and landlords"
        subtitle="Approved agents you can message directly."
      />
      {q.isError ? (
        <ErrorState onRetry={() => q.refetch()} />
      ) : q.isPending ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      ) : q.data.length === 0 ? (
        <EmptyState
          title="No agents yet"
          body="Approved agents will appear here."
          action={{ label: 'Browse homes', to: '/properties' }}
        />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {q.data.map((a) => (
            <li
              key={a.userId}
              className="relative flex items-center gap-4 rounded-card bg-white p-5 shadow-card"
            >
              <Avatar name={a.displayName} size={56} />
              <div className="min-w-0">
                <h2 className="truncate text-base font-semibold">
                  <Link to={`/agents/${a.userId}`} className="after:absolute after:inset-0">
                    {a.displayName}
                  </Link>
                </h2>
                <p className="truncate text-sm text-muted">{a.title}</p>
                <p className="mt-1 text-sm text-ink">
                  {a.listingCount} live {a.listingCount === 1 ? 'listing' : 'listings'}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
