import { PropertyCard, PropertyCardSkeleton } from '@/components/PropertyCard'
import { PageHeader } from '@/components/PageHeader'
import { EmptyState, ErrorState } from '@/components/ui/States'
import { useSavedList } from '@/lib/queries'
import { useTitle } from '@/lib/useTitle'
import { Bookmark } from 'lucide-react'

export default function SavedPage() {
  useTitle('Saved homes')
  const q = useSavedList()
  return (
    <div className="container-page py-5 lg:py-10">
      <PageHeader title="Saved homes" />
      {q.isError ? (
        <ErrorState onRetry={() => q.refetch()} />
      ) : q.isPending ? (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-6">
          {[0, 1, 2, 3].map((i) => (
            <PropertyCardSkeleton key={i} />
          ))}
        </div>
      ) : q.data.length === 0 ? (
        <EmptyState
          icon={<Bookmark className="size-6" aria-hidden />}
          title="No saved homes yet"
          body="Tap the heart on any home to keep it here."
          action={{ label: 'Browse homes', to: '/properties' }}
        />
      ) : (
        <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-6">
          {q.data.map((p) => (
            <li key={p.id} className="flex">
              <PropertyCard property={p} className="w-full" />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
