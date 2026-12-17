import { useQuery } from '@tanstack/react-query'
import { CalendarCheck } from 'lucide-react'
import { services } from '@/services'
import { PageHeader } from '@/components/PageHeader'
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/States'
import { useTitle } from '@/lib/useTitle'
import { InspectionCard } from './InspectionList'

export default function InspectionsPage() {
  useTitle('My inspections')
  const q = useQuery({ queryKey: ['inspections', 'mine'], queryFn: services.inspections.mine })
  return (
    <div className="container-page max-w-3xl py-5 lg:py-10">
      <PageHeader title="My inspections" back="/profile" />
      {q.isError ? (
        <ErrorState onRetry={() => q.refetch()} />
      ) : q.isPending ? (
        <div className="space-y-3">
          {[0, 1].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      ) : q.data.length === 0 ? (
        <EmptyState
          icon={<CalendarCheck className="size-6" aria-hidden />}
          title="No inspections yet"
          body="Open a home you like and choose Book inspection."
          action={{ label: 'Browse homes', to: '/properties' }}
        />
      ) : (
        <ul className="space-y-3">
          {q.data.map((i) => (
            <InspectionCard key={i.id} i={i} />
          ))}
        </ul>
      )}
    </div>
  )
}
