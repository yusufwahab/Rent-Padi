import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CalendarCheck } from 'lucide-react'
import { services } from '@/services'
import type { InspectionView } from '@/types'
import { PageHeader } from '@/components/PageHeader'
import { Button } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Dialog'
import { TextField } from '@/components/ui/Field'
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/States'
import { useToast } from '@/components/ui/Toast'
import { useTitle } from '@/lib/useTitle'
import { InspectionCard } from '@/features/inspections/InspectionList'

export default function AgentInspectionsPage() {
  useTitle('Inspection requests')
  const qc = useQueryClient()
  const toast = useToast()
  const [resched, setResched] = useState<InspectionView | null>(null)
  const [when, setWhen] = useState('')
  const q = useQuery({ queryKey: ['inspections', 'agent'], queryFn: services.inspections.forAgent })
  const respond = useMutation({
    mutationFn: (v: {
      id: string
      status: 'accepted' | 'declined' | 'rescheduled'
      time?: string
    }) => services.inspections.respond(v.id, v.status, v.time),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['inspections'] })
      toast('Response sent')
      setResched(null)
    },
    onError: (e) => toast(e instanceof Error ? e.message : 'Could not respond', 'error'),
  })
  return (
    <div className="container-page max-w-3xl py-5 lg:py-10">
      <PageHeader title="Inspection requests" back="/agent/listings" />
      {q.isError ? (
        <ErrorState onRetry={() => q.refetch()} />
      ) : q.isPending ? (
        <div className="space-y-3">
          {[0, 1].map((i) => (
            <Skeleton key={i} className="h-36" />
          ))}
        </div>
      ) : q.data.length === 0 ? (
        <EmptyState
          icon={<CalendarCheck className="size-6" aria-hidden />}
          title="No inspection requests"
          body="Requests from renters appear here."
        />
      ) : (
        <ul className="space-y-3">
          {q.data.map((i) => (
            <InspectionCard
              key={i.id}
              i={i}
              who={i.renterName}
              actions={
                i.status === 'requested' || i.status === 'rescheduled' ? (
                  <>
                    <Button
                      size="sm"
                      onClick={() => respond.mutate({ id: i.id, status: 'accepted' })}
                    >
                      Accept
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setResched(i)
                        setWhen('')
                      }}
                    >
                      Suggest new time
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-danger"
                      onClick={() => respond.mutate({ id: i.id, status: 'declined' })}
                    >
                      Decline
                    </Button>
                  </>
                ) : undefined
              }
            />
          ))}
        </ul>
      )}
      <Dialog
        open={!!resched}
        onOpenChange={(o) => !o && setResched(null)}
        title="Suggest a new time"
        description={resched?.property.title}
      >
        <form
          className="space-y-4 pb-2"
          onSubmit={(e) => {
            e.preventDefault()
            if (resched && when)
              respond.mutate({
                id: resched.id,
                status: 'rescheduled',
                time: new Date(when).toISOString(),
              })
          }}
        >
          <TextField
            label="New date and time"
            type="datetime-local"
            value={when}
            onChange={(e) => setWhen(e.target.value)}
            required
          />
          <Button
            type="submit"
            size="lg"
            className="w-full"
            loading={respond.isPending}
            disabled={!when}
          >
            Send new time
          </Button>
        </form>
      </Dialog>
    </div>
  )
}
