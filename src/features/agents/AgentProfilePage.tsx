import { useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { services } from '@/services'
import { Avatar } from '@/components/ui/Avatar'
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/States'
import { PropertyCard } from '@/components/PropertyCard'
import { buttonClasses } from '@/components/ui/Button'
import { Phone } from 'lucide-react'
import { useTitle } from '@/lib/useTitle'

export default function AgentProfilePage() {
  const { id = '' } = useParams()
  const q = useQuery({
    queryKey: ['agent', id],
    queryFn: () => services.agent.profile(id),
    retry: false,
  })
  useTitle(q.data?.agent.displayName ?? 'Agent')
  if (q.isPending)
    return (
      <div className="container-page py-8">
        <Skeleton className="h-40" />
      </div>
    )
  if (q.isError)
    return (
      <div className="container-page py-10">
        {q.error instanceof Error && /not found/i.test(q.error.message) ? (
          <EmptyState title="Agent not found" action={{ label: 'See all agents', to: '/agents' }} />
        ) : (
          <ErrorState onRetry={() => q.refetch()} />
        )}
      </div>
    )
  const { agent, listings } = q.data
  return (
    <div className="container-page py-6 lg:py-10">
      <div className="flex flex-col gap-5 rounded-card bg-white p-6 shadow-card sm:flex-row sm:items-center">
        <Avatar name={agent.displayName} size={80} />
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-navy">{agent.displayName}</h1>
          <p className="text-muted">{agent.title}</p>
          {agent.bio && <p className="mt-3 max-w-2xl">{agent.bio}</p>}
        </div>
        {agent.publicPhone && (
          <a href={`tel:${agent.publicPhone}`} className={buttonClasses('call')}>
            <Phone className="size-5" aria-hidden />
            Call Agent
          </a>
        )}
      </div>
      <h2 className="mb-4 mt-10 text-xl font-semibold lg:text-2xl">Live listings</h2>
      {listings.length === 0 ? (
        <EmptyState title="No live listings yet" />
      ) : (
        <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-6">
          {listings.map((p) => (
            <li key={p.id} className="flex">
              <PropertyCard property={p} className="w-full" />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
