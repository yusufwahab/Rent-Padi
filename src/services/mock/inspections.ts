import type { InspectionView } from '@/types'
import type { InspectionsService } from '../types'
import { commit, db, newId, requireRole, requireUser, run, ServiceError } from './db'

function view(i: ReturnType<typeof db>['inspections'][number]): InspectionView {
  const d = db()
  const p = d.properties.find((x) => x.id === i.propertyId)
  const r = d.users.find((u) => u.id === i.renterId)
  return {
    ...i,
    property: {
      id: i.propertyId,
      title: p?.title ?? 'Property no longer available',
      area: p?.area ?? '',
      city: p?.city ?? '',
    },
    renterName: r ? `${r.firstName} ${r.lastName}`.trim() : 'Unknown',
  }
}

const byDate = (a: InspectionView, b: InspectionView) => b.scheduledAt.localeCompare(a.scheduledAt)

export const inspections: InspectionsService = {
  request: (input) =>
    run(() => {
      const u = requireUser()
      const d = db()
      const p = d.properties.find((x) => x.id === input.propertyId && x.status === 'live')
      if (!p) throw new ServiceError('This property is not available.', 'not_found')
      if (p.agentId === u.id)
        throw new ServiceError('You cannot inspect your own listing.', 'forbidden')
      if (new Date(input.scheduledAt).getTime() < Date.now()) {
        throw new ServiceError('Choose a time in the future.', 'invalid')
      }
      const insp = {
        id: newId('i'),
        propertyId: p.id,
        renterId: u.id,
        scheduledAt: input.scheduledAt,
        mode: input.mode,
        note: input.note.trim(),
        status: 'requested' as const,
      }
      d.inspections.push(insp)
      d.notifications.push({
        id: newId('n'),
        userId: p.agentId,
        type: 'inspection',
        payload: {
          title: 'New inspection request',
          body: `${u.firstName} ${u.lastName} asked to inspect ${p.title}.`,
          href: '/agent/inspections',
        },
        readAt: null,
        createdAt: new Date().toISOString(),
      })
      commit()
      return insp
    }),

  mine: () =>
    run(() => {
      const u = requireUser()
      return db()
        .inspections.filter((i) => i.renterId === u.id)
        .map(view)
        .sort(byDate)
    }),

  forAgent: () =>
    run(() => {
      const u = requireRole('agent')
      const d = db()
      return d.inspections
        .filter((i) => d.properties.find((p) => p.id === i.propertyId)?.agentId === u.id)
        .map(view)
        .sort(byDate)
    }),

  respond: (id, status, newTime) =>
    run(() => {
      const u = requireRole('agent')
      const d = db()
      const i = d.inspections.find((x) => x.id === id)
      const p = i && d.properties.find((x) => x.id === i.propertyId)
      if (!i || !p || p.agentId !== u.id)
        throw new ServiceError('Inspection not found.', 'not_found')
      if (status === 'rescheduled') {
        if (!newTime || new Date(newTime).getTime() < Date.now())
          throw new ServiceError('Choose a time in the future.', 'invalid')
        i.scheduledAt = newTime
      }
      i.status = status
      const text = {
        accepted: 'accepted',
        declined: 'declined',
        rescheduled: 'moved to a new time',
      }[status]
      d.notifications.push({
        id: newId('n'),
        userId: i.renterId,
        type: 'inspection',
        payload: {
          title: `Inspection ${text}`,
          body: `Your inspection for ${p.title} was ${text}.`,
          href: '/inspections',
        },
        readAt: null,
        createdAt: new Date().toISOString(),
      })
      commit()
    }),
}
