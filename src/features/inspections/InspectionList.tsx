import { CalendarClock, Video, Home } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { InspectionStatus, InspectionView } from '@/types'
import { formatDateTime } from '@/lib/format'
import { cn } from '@/lib/cn'
import type { ReactNode } from 'react'

const statusStyle: Record<InspectionStatus, string> = {
  requested: 'bg-amber-100 text-amber-900',
  accepted: 'bg-emerald-100 text-emerald-900',
  declined: 'bg-red-100 text-red-900',
  rescheduled: 'bg-blue-100 text-blue-900',
}
const statusLabel: Record<InspectionStatus, string> = {
  requested: 'Awaiting reply',
  accepted: 'Accepted',
  declined: 'Declined',
  rescheduled: 'New time proposed',
}

export function InspectionCard({
  i,
  who,
  actions,
}: {
  i: InspectionView
  who?: string
  actions?: ReactNode
}) {
  return (
    <li className="rounded-card bg-white p-4 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-base font-semibold">
            <Link to={`/properties/${i.property.id}`} className="hover:underline">
              {i.property.title}
            </Link>
          </h2>
          <p className="text-sm text-muted">
            {i.property.area}, {i.property.city}
          </p>
        </div>
        <span
          className={cn(
            'shrink-0 rounded-full px-3 py-1 text-xs font-semibold',
            statusStyle[i.status],
          )}
        >
          {statusLabel[i.status]}
        </span>
      </div>
      <p className="mt-3 flex items-center gap-2 text-sm">
        <CalendarClock className="size-4 text-navy" aria-hidden />
        <time dateTime={i.scheduledAt}>{formatDateTime(i.scheduledAt)}</time>
      </p>
      <p className="mt-1 flex items-center gap-2 text-sm">
        {i.mode === 'virtual' ? (
          <Video className="size-4 text-navy" aria-hidden />
        ) : (
          <Home className="size-4 text-navy" aria-hidden />
        )}
        {i.mode === 'virtual' ? 'Virtual inspection' : 'Physical inspection'}
      </p>
      {who && <p className="mt-1 text-sm text-muted">Requested by {who}</p>}
      {i.note && <p className="mt-2 rounded-lg bg-band p-2.5 text-sm">“{i.note}”</p>}
      {actions && <div className="mt-3 flex flex-wrap gap-2">{actions}</div>}
    </li>
  )
}
