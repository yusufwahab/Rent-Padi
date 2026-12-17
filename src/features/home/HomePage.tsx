import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Bell, Search, SlidersHorizontal } from 'lucide-react'
import { Avatar } from '@/components/ui/Avatar'
import { FilterChip } from '@/components/ui/FilterChip'
import { EmptyState, ErrorState } from '@/components/ui/States'
import { PropertyCard, PropertyCardSkeleton } from '@/components/PropertyCard'
import { useSession } from '@/app/session'
import { useFeatured, useNotificationCount, useRecommendations } from '@/lib/queries'
import { fullName } from '@/lib/format'
import { useTitle } from '@/lib/useTitle'
import type { Property } from '@/types'

const chips = [
  { key: 'all', label: 'All', test: () => true, query: '' },
  {
    key: 'rent',
    label: 'Rent',
    test: (p: Property) => p.purpose === 'rent',
    query: 'purpose=rent',
  },
  {
    key: 'shortlet',
    label: 'Shortlets',
    test: (p: Property) => p.purpose === 'shortlet',
    query: 'purpose=shortlet',
  },
  {
    key: 'sale',
    label: 'For Sale',
    test: (p: Property) => p.purpose === 'sale',
    query: 'purpose=sale',
  },
  {
    key: 'house',
    label: 'House',
    test: (p: Property) => p.type === 'house' || p.type === 'duplex',
    query: 'type=house',
  },
]

function Row({
  title,
  query,
  state,
  to,
}: {
  title: string
  query: ReturnType<typeof useFeatured>
  state: (typeof chips)[number]
  to: string
}) {
  const items = useMemo(() => (query.data ?? []).filter(state.test), [query.data, state])
  return (
    <section aria-labelledby={`${title}-h`} className="mt-7">
      <div className="mb-3 flex items-center justify-between">
        <h2 id={`${title}-h`} className="text-base font-semibold lg:text-2xl">
          {title}
        </h2>
        <Link
          to={to}
          className="flex min-h-11 items-center text-sm font-semibold text-orange-ink hover:underline"
        >
          See All<span className="sr-only"> {title}</span>
        </Link>
      </div>
      {query.isError ? (
        <ErrorState onRetry={() => query.refetch()} />
      ) : query.isPending ? (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
          {[0, 1, 2, 3].map((i) => (
            <PropertyCardSkeleton key={i} />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          title="No homes in this category yet"
          body="Try another category or browse everything."
          action={{ label: 'Browse all homes', to: '/properties' }}
        />
      ) : (
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
          {items.slice(0, 4).map((p) => (
            <li key={p.id} className="flex">
              <PropertyCard property={p} className="w-full" />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default function HomePage() {
  useTitle('Home')
  const { user } = useSession()
  const navigate = useNavigate()
  const notes = useNotificationCount().data ?? 0
  const [chip, setChip] = useState(chips[0]!)
  const [q, setQ] = useState('')
  const featured = useFeatured()
  const recs = useRecommendations()

  const search = (e: React.FormEvent) => {
    e.preventDefault()
    navigate(`/properties${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`)
  }
  const suffix = chip.query ? `?${chip.query}` : ''

  return (
    <div className="container-page pb-8 pt-5 lg:pt-10">
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {user && <Avatar name={fullName(user)} size={48} />}
          <div>
            <p className="text-sm text-muted">
              {user ? `Hello, ${user.firstName}` : 'Hello there'}
            </p>
            <h1 className="text-xl font-bold text-navy lg:text-3xl">
              {user ? 'Welcome Back' : 'Find your next home'}
            </h1>
          </div>
        </div>
        {user && (
          <Link
            to="/notifications"
            aria-label="Notifications"
            className="relative flex size-11 items-center justify-center rounded-full bg-white shadow-card lg:hidden"
          >
            <Bell className="size-5" aria-hidden />
            {notes > 0 && (
              <span
                className="absolute right-2.5 top-2.5 size-2.5 rounded-full bg-danger"
                aria-label={`${notes} unread`}
              />
            )}
          </Link>
        )}
      </header>

      <form role="search" onSubmit={search} className="mt-5 flex gap-3 lg:max-w-2xl">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted"
            aria-hidden
          />
          <input
            type="search"
            aria-label="Search your home"
            placeholder="Search your home"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="min-h-12 w-full rounded-xl border border-border bg-white pl-12 pr-4 text-base focus:border-navy focus:outline-none focus:ring-2 focus:ring-navy/30"
          />
        </div>
        <Link
          to="/properties"
          aria-label="Filters"
          className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-border bg-white"
        >
          <SlidersHorizontal className="size-5" aria-hidden />
        </Link>
      </form>

      <div
        className="no-scrollbar -mx-4 mt-5 flex gap-2 overflow-x-auto px-4"
        role="group"
        aria-label="Property category"
      >
        {chips.map((c) => (
          <FilterChip key={c.key} active={c.key === chip.key} onClick={() => setChip(c)}>
            {c.label}
          </FilterChip>
        ))}
      </div>

      <Row title="Featured Properties" query={featured} state={chip} to={`/properties${suffix}`} />
      <Row title="Recommendations for you" query={recs} state={chip} to={`/properties${suffix}`} />
    </div>
  )
}
