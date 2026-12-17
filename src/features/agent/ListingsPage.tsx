import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { services } from '@/services'
import type { ListingStatus } from '@/types'
import { PageHeader } from '@/components/PageHeader'
import { PriceTag } from '@/components/PriceTag'
import { Button, LinkButton } from '@/components/ui/Button'
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/States'
import { Img } from '@/components/ui/Img'
import { useToast } from '@/components/ui/Toast'
import { useTitle } from '@/lib/useTitle'
import { cn } from '@/lib/cn'

export const statusStyle: Record<ListingStatus, string> = {
  draft: 'bg-slate-200 text-slate-800',
  pending: 'bg-amber-100 text-amber-900',
  live: 'bg-emerald-100 text-emerald-900',
  rejected: 'bg-red-100 text-red-900',
  rented: 'bg-blue-100 text-blue-900',
}
const statusText: Record<ListingStatus, string> = {
  draft: 'Draft',
  pending: 'Pending review',
  live: 'Live',
  rejected: 'Needs changes',
  rented: 'Rented',
}

export default function ListingsPage() {
  useTitle('My listings')
  const qc = useQueryClient()
  const toast = useToast()
  const q = useQuery({ queryKey: ['agent', 'listings'], queryFn: services.agent.myListings })
  const done = () =>
    qc
      .invalidateQueries({ queryKey: ['agent'] })
      .then(() => qc.invalidateQueries({ queryKey: ['properties'] }))
  const rent = useMutation({
    mutationFn: (v: { id: string; rented: boolean }) => services.agent.setRented(v.id, v.rented),
    onSuccess: done,
    onError: () => toast('Could not update the listing', 'error'),
  })
  const del = useMutation({
    mutationFn: services.agent.removeListing,
    onSuccess: () => {
      toast('Listing deleted')
      done()
    },
    onError: () => toast('Could not delete the listing', 'error'),
  })
  return (
    <div className="container-page py-5 lg:py-10">
      <PageHeader
        title="My listings"
        back="/profile"
        action={
          <LinkButton to="/agent/listings/new">
            <Plus className="size-5" aria-hidden />
            New listing
          </LinkButton>
        }
      />
      <p className="-mt-2 mb-5 text-sm">
        <Link to="/agent/inspections" className="font-semibold text-message underline">
          View inspection requests
        </Link>
      </p>
      {q.isError ? (
        <ErrorState onRetry={() => q.refetch()} />
      ) : q.isPending ? (
        <div className="grid gap-3 lg:grid-cols-2">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-36" />
          ))}
        </div>
      ) : q.data.length === 0 ? (
        <EmptyState
          title="No listings yet"
          body="Create your first listing. An admin reviews it before it goes live."
          action={{ label: 'Create a listing', to: '/agent/listings/new' }}
        />
      ) : (
        <ul className="grid grid-cols-[minmax(0,1fr)] gap-3 lg:grid-cols-2">
          {q.data.map((p) => {
            const cover = p.images.find((i) => i.isCover) ?? p.images[0]
            return (
              <li key={p.id} className="flex gap-4 rounded-card bg-white p-3 shadow-card">
                <div className="size-28 shrink-0 overflow-hidden rounded-photo bg-band">
                  {cover && (
                    <Img
                      src={cover.src}
                      alt={cover.alt}
                      width={112}
                      height={112}
                      className="size-full object-cover"
                    />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-x-2 gap-y-1">
                    <h2 className="min-w-0 truncate text-base font-semibold">
                      <Link to={`/properties/${p.id}`} className="hover:underline">
                        {p.title}
                      </Link>
                    </h2>
                    <span
                      className={cn(
                        'shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold',
                        statusStyle[p.status],
                      )}
                    >
                      {statusText[p.status]}
                    </span>
                  </div>
                  <p className="truncate text-sm text-muted">
                    {p.area}, {p.city}
                  </p>
                  <PriceTag price={p.price} period={p.pricePeriod} />
                  {p.status === 'rejected' && p.rejectionReason && (
                    <p className="mt-1 text-sm text-danger">{p.rejectionReason}</p>
                  )}
                  <div className="mt-2 flex flex-wrap gap-2">
                    <LinkButton
                      to={`/agent/listings/${p.id}/edit`}
                      variant="outline"
                      size="sm"
                      className="min-h-11"
                    >
                      <Pencil className="size-4" aria-hidden />
                      Edit
                    </LinkButton>
                    {(p.status === 'live' || p.status === 'rented') && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => rent.mutate({ id: p.id, rented: p.status === 'live' })}
                      >
                        {p.status === 'live' ? 'Mark as rented' : 'Mark as available'}
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-danger"
                      aria-label={`Delete ${p.title}`}
                      onClick={() => {
                        if (window.confirm(`Delete “${p.title}”? This cannot be undone.`))
                          del.mutate(p.id)
                      }}
                    >
                      <Trash2 className="size-4" aria-hidden />
                      Delete
                    </Button>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
