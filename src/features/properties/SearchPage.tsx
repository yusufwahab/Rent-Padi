import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, SlidersHorizontal } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Dialog'
import { FilterChip } from '@/components/ui/FilterChip'
import { SelectField } from '@/components/ui/Field'
import { EmptyState, ErrorState } from '@/components/ui/States'
import { PropertyCard, PropertyCardSkeleton } from '@/components/PropertyCard'
import { useProperties } from '@/lib/queries'
import { formatNaira } from '@/lib/format'
import { useTitle } from '@/lib/useTitle'
import type { PropertyFilters } from '@/types'
import { parseFilters, toParams } from './filters'
import { FiltersPanel } from './FiltersPanel'
import { purposeLabel, typeLabel } from './labels'

export default function SearchPage() {
  useTitle('Search homes')
  const [params, setParams] = useSearchParams()
  const filters = useMemo(() => parseFilters(params), [params])
  const [sheet, setSheet] = useState(false)
  const [text, setText] = useState(filters.q ?? '')
  const query = useProperties(filters)

  const apply = (next: PropertyFilters) => setParams(toParams(next), { replace: false })

  // Debounce typing into the URL.
  useEffect(() => {
    if ((filters.q ?? '') === text.trim()) return
    const t = setTimeout(
      () =>
        setParams(toParams({ ...filters, q: text.trim() || undefined, page: 1 }), {
          replace: true,
        }),
      350,
    )
    return () => clearTimeout(t)
  }, [text, filters, setParams])
  // Keep the box in step when filters are cleared elsewhere or the user navigates back.
  const [prevQ, setPrevQ] = useState(filters.q)
  if (prevQ !== filters.q) {
    setPrevQ(filters.q)
    setText(filters.q ?? '')
  }

  const chips: { label: string; clear: Partial<PropertyFilters> }[] = []
  if (filters.q) chips.push({ label: `“${filters.q}”`, clear: { q: undefined } })
  if (filters.purpose)
    chips.push({ label: purposeLabel[filters.purpose], clear: { purpose: undefined } })
  if (filters.type) chips.push({ label: typeLabel[filters.type], clear: { type: undefined } })
  if (filters.area) chips.push({ label: filters.area, clear: { area: undefined } })
  if (filters.minPrice !== undefined)
    chips.push({ label: `Min ${formatNaira(filters.minPrice)}`, clear: { minPrice: undefined } })
  if (filters.maxPrice !== undefined)
    chips.push({ label: `Max ${formatNaira(filters.maxPrice)}`, clear: { maxPrice: undefined } })
  if (filters.bedrooms !== undefined)
    chips.push({
      label: `${filters.bedrooms}${filters.bedrooms >= 5 ? '+' : ''} bed`,
      clear: { bedrooms: undefined },
    })
  for (const a of filters.amenities ?? [])
    chips.push({ label: a, clear: { amenities: filters.amenities?.filter((x) => x !== a) } })

  const clearAll = () => apply({ sort: filters.sort })
  const panel = <FiltersPanel value={filters} onChange={apply} onClear={clearAll} />
  const data = query.data
  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1

  return (
    <div className="container-page py-5 lg:py-10">
      <h1 className="mb-4 text-xl font-bold text-navy lg:text-3xl">Search homes</h1>
      <div className="lg:grid lg:grid-cols-[280px_1fr] lg:gap-10">
        <aside className="hidden lg:block" aria-label="Filters">
          <div className="sticky top-24 max-h-[calc(100dvh-7rem)] overflow-y-auto rounded-card border border-border bg-white p-5">
            <h2 className="mb-4 text-lg font-semibold">Filters</h2>
            {panel}
          </div>
        </aside>

        <div>
          <form role="search" onSubmit={(e) => e.preventDefault()} className="flex gap-3">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted"
                aria-hidden
              />
              <input
                type="search"
                aria-label="Search by keyword, area or city"
                placeholder="Search by title, area or city"
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="min-h-12 w-full rounded-xl border border-border bg-white pl-12 pr-4 focus:border-navy focus:outline-none focus:ring-2 focus:ring-navy/30"
              />
            </div>
            <Button
              variant="outline"
              pill={false}
              className="lg:hidden"
              onClick={() => setSheet(true)}
              aria-label="Open filters"
            >
              <SlidersHorizontal className="size-5" aria-hidden />
              <span className="hidden sm:inline">Filters</span>
            </Button>
          </form>

          {chips.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-2" aria-label="Active filters">
              {chips.map((c) => (
                <li key={c.label}>
                  <FilterChip onRemove={() => apply({ ...filters, ...c.clear, page: 1 })}>
                    {c.label}
                  </FilterChip>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={clearAll}
                  className="min-h-8 px-2 text-sm font-semibold text-message underline"
                >
                  Clear all
                </button>
              </li>
            </ul>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <p aria-live="polite" className="text-sm text-muted">
              {data ? `${data.total} ${data.total === 1 ? 'home' : 'homes'} found` : 'Searching…'}
            </p>
            <div className="w-48">
              <SelectField
                label="Sort by"
                value={filters.sort ?? 'newest'}
                onChange={(e) =>
                  apply({ ...filters, sort: e.target.value as PropertyFilters['sort'], page: 1 })
                }
              >
                <option value="newest">Newest</option>
                <option value="price_asc">Price: low to high</option>
                <option value="price_desc">Price: high to low</option>
              </SelectField>
            </div>
          </div>

          <div className="mt-4">
            {query.isError ? (
              <ErrorState onRetry={() => query.refetch()} />
            ) : query.isPending ? (
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 lg:gap-6">
                {Array.from({ length: 6 }, (_, i) => (
                  <PropertyCardSkeleton key={i} />
                ))}
              </div>
            ) : query.data.items.length === 0 ? (
              <EmptyState
                title="No homes match your search"
                body="Try removing a filter or searching a different area."
                action={
                  chips.length
                    ? { label: 'Clear all filters', onClick: clearAll }
                    : { label: 'Back to home', to: '/home' }
                }
              />
            ) : (
              <ul className="grid grid-cols-2 gap-3 lg:grid-cols-3 lg:gap-6">
                {query.data.items.map((p) => (
                  <li key={p.id} className="flex">
                    <PropertyCard property={p} variant="full" className="w-full" />
                  </li>
                ))}
              </ul>
            )}
          </div>

          {data && totalPages > 1 && (
            <nav aria-label="Pagination" className="mt-8 flex items-center justify-center gap-4">
              <Button
                variant="outline"
                disabled={data.page <= 1}
                onClick={() => apply({ ...filters, page: data.page - 1 })}
              >
                Previous
              </Button>
              <span className="text-sm text-muted">
                Page {data.page} of {totalPages}
              </span>
              <Button
                variant="outline"
                disabled={data.page >= totalPages}
                onClick={() => apply({ ...filters, page: data.page + 1 })}
              >
                Next
              </Button>
            </nav>
          )}
        </div>
      </div>

      <Dialog open={sheet} onOpenChange={setSheet} title="Filters" variant="sheet">
        <div className="pb-4">{panel}</div>
        <Button size="lg" className="sticky bottom-0 mt-2 w-full" onClick={() => setSheet(false)}>
          Show {query.data ? query.data.total : ''} homes
        </Button>
      </Dialog>
    </div>
  )
}
