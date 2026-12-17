import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { ShieldCheck } from 'lucide-react'
import { services } from '@/services'
import { PageHeader } from '@/components/PageHeader'
import { PriceTag } from '@/components/PriceTag'
import { Button } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Dialog'
import { TextAreaField } from '@/components/ui/Field'
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/States'
import { useToast } from '@/components/ui/Toast'
import { useTitle } from '@/lib/useTitle'

type Target = { kind: 'listing' | 'agent'; id: string; name: string }

export default function AdminPage() {
  useTitle('Admin review')
  const qc = useQueryClient()
  const toast = useToast()
  const [reject, setReject] = useState<Target | null>(null)
  const [reason, setReason] = useState('')
  const q = useQuery({ queryKey: ['admin', 'queue'], queryFn: services.admin.queue })
  const review = useMutation({
    mutationFn: (v: Target & { approve: boolean; reason?: string }) =>
      v.kind === 'listing'
        ? services.admin.reviewListing(v.id, v.approve, v.reason)
        : services.admin.reviewAgent(v.id, v.approve, v.reason),
    onSuccess: (_d, v) => {
      toast(v.approve ? `${v.name} approved` : `${v.name} rejected`)
      setReject(null)
      setReason('')
      qc.invalidateQueries({ queryKey: ['admin'] })
      qc.invalidateQueries({ queryKey: ['properties'] })
      qc.invalidateQueries({ queryKey: ['agents'] })
    },
    onError: (e) => toast(e instanceof Error ? e.message : 'Could not save your decision', 'error'),
  })
  const empty = q.data && q.data.listings.length === 0 && q.data.agents.length === 0
  return (
    <div className="container-page max-w-4xl py-5 lg:py-10">
      <PageHeader
        title="Admin review"
        back="/profile"
        subtitle="Approve listings and agent requests."
      />
      {q.isError ? (
        <ErrorState onRetry={() => q.refetch()} />
      ) : q.isPending ? (
        <Skeleton className="h-64" />
      ) : empty ? (
        <EmptyState
          icon={<ShieldCheck className="size-6" aria-hidden />}
          title="Nothing to review"
          body="New listings and agent requests will appear here."
        />
      ) : (
        <div className="space-y-10">
          <section aria-labelledby="ql">
            <h2 id="ql" className="mb-3 text-lg font-semibold">
              Pending listings ({q.data.listings.length})
            </h2>
            {q.data.listings.length === 0 ? (
              <p className="text-muted">No listings waiting.</p>
            ) : (
              <ul className="space-y-3">
                {q.data.listings.map((p) => (
                  <li key={p.id} className="rounded-card bg-white p-4 shadow-card">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="font-semibold">
                          <Link className="hover:underline" to={`/properties/${p.id}`}>
                            {p.title}
                          </Link>
                        </h3>
                        <p className="text-sm text-muted">
                          {p.address}, {p.area}, {p.city} · {p.images.length} photos
                        </p>
                        <PriceTag price={p.price} period={p.pricePeriod} />
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() =>
                            review.mutate({
                              kind: 'listing',
                              id: p.id,
                              name: p.title,
                              approve: true,
                            })
                          }
                          loading={review.isPending && review.variables?.id === p.id}
                        >
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setReject({ kind: 'listing', id: p.id, name: p.title })}
                        >
                          Reject
                        </Button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section aria-labelledby="qa">
            <h2 id="qa" className="mb-3 text-lg font-semibold">
              Agent requests ({q.data.agents.length})
            </h2>
            {q.data.agents.length === 0 ? (
              <p className="text-muted">No agent requests waiting.</p>
            ) : (
              <ul className="space-y-3">
                {q.data.agents.map((a) => (
                  <li
                    key={a.userId}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-card bg-white p-4 shadow-card"
                  >
                    <div>
                      <h3 className="font-semibold">{a.displayName}</h3>
                      <p className="text-sm text-muted">
                        {a.email} · {a.title}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() =>
                          review.mutate({
                            kind: 'agent',
                            id: a.userId,
                            name: a.displayName,
                            approve: true,
                          })
                        }
                      >
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          setReject({ kind: 'agent', id: a.userId, name: a.displayName })
                        }
                      >
                        Reject
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}
      <Dialog
        open={!!reject}
        onOpenChange={(o) => !o && setReject(null)}
        title={`Reject ${reject?.name ?? ''}`}
        description="Tell them what to fix. They will see this reason."
      >
        <form
          className="space-y-4 pb-2"
          onSubmit={(e) => {
            e.preventDefault()
            if (reject && reason.trim()) review.mutate({ ...reject, approve: false, reason })
          }}
        >
          <TextAreaField
            label="Reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            required
          />
          <Button
            type="submit"
            variant="danger"
            size="lg"
            className="w-full"
            loading={review.isPending}
            disabled={!reason.trim()}
          >
            Reject
          </Button>
        </form>
      </Dialog>
    </div>
  )
}
