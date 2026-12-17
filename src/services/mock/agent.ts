import type { Property } from '@/types'
import type { AdminService, AgentService } from '../types'
import { commit, db, newId, requireRole, run, ServiceError } from './db'

const KEY_FIELDS = [
  'title',
  'price',
  'pricePeriod',
  'purpose',
  'type',
  'address',
  'area',
  'city',
  'bedrooms',
  'bathrooms',
] as const

function own(id: string, userId: string): Property {
  const p = db().properties.find((x) => x.id === id)
  if (!p || p.agentId !== userId) throw new ServiceError('Listing not found.', 'not_found')
  return p
}

export const agent: AgentService = {
  directory: () =>
    run(() => {
      const d = db()
      return d.agents
        .filter((a) => a.status === 'approved')
        .map((a) => ({
          ...a,
          listingCount: d.properties.filter((p) => p.agentId === a.userId && p.status === 'live')
            .length,
        }))
    }),

  profile: (userId) =>
    run(() => {
      const d = db()
      const a = d.agents.find((x) => x.userId === userId && x.status === 'approved')
      if (!a) throw new ServiceError('Agent not found.', 'not_found')
      return {
        agent: a,
        listings: d.properties.filter((p) => p.agentId === userId && p.status === 'live'),
      }
    }),

  myProfile: () =>
    run(() => {
      const id = db().session
      return db().agents.find((a) => a.userId === id) ?? null
    }),

  myListings: () =>
    run(() => {
      const u = requireRole('agent')
      return db()
        .properties.filter((p) => p.agentId === u.id)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    }),

  myListing: (id) => run(() => own(id, requireRole('agent').id)),

  saveListing: (input, submit) =>
    run(() => {
      const u = requireRole('agent')
      const d = db()
      if (submit && input.images.length === 0)
        throw new ServiceError('Add at least one photo before submitting.', 'invalid')
      const images = input.images.map((img, i) => ({ ...img, position: i, isCover: false }))
      if (images[0]) {
        const cover = input.images.find((i) => i.isCover) ?? input.images[0]
        images.forEach((i) => {
          i.isCover = i.id === cover?.id
        })
        if (!images.some((i) => i.isCover) && images[0]) images[0].isCover = true
      }
      const fields = {
        title: input.title.trim(),
        description: input.description.trim(),
        purpose: input.purpose,
        type: input.type,
        price: input.price,
        pricePeriod: input.purpose === 'sale' ? null : (input.pricePeriod ?? 'year'),
        bedrooms: input.bedrooms,
        bathrooms: input.bathrooms,
        address: input.address.trim(),
        area: input.area.trim(),
        city: input.city.trim(),
        amenities: input.amenities,
        images,
      }
      if (input.id) {
        const p = own(input.id, u.id)
        const keyChanged = KEY_FIELDS.some((k) => p[k] !== fields[k])
        const imagesChanged =
          JSON.stringify(p.images.map((i) => i.src)) !== JSON.stringify(images.map((i) => i.src))
        const wasLive = p.status === 'live'
        Object.assign(p, fields)
        if (wasLive) {
          // Changing key details sends a live listing back for review.
          if (keyChanged || imagesChanged) p.status = 'pending'
        } else if (p.status === 'draft' || p.status === 'rejected' || p.status === 'pending') {
          p.status = submit ? 'pending' : p.status === 'pending' ? 'pending' : 'draft'
          if (submit) p.rejectionReason = null
        }
        commit()
        return p
      }
      const p: Property = {
        id: newId('p'),
        agentId: u.id,
        ...fields,
        state: 'Lagos',
        status: submit ? 'pending' : 'draft',
        rejectionReason: null,
        isFeatured: false,
        createdAt: new Date().toISOString(),
      }
      d.properties.push(p)
      commit()
      return p
    }),

  setRented: (id, rented) =>
    run(() => {
      const p = own(id, requireRole('agent').id)
      if (rented && p.status === 'live') p.status = 'rented'
      else if (!rented && p.status === 'rented') p.status = 'live'
      commit()
    }),

  removeListing: (id) =>
    run(() => {
      const u = requireRole('agent')
      own(id, u.id)
      const d = db()
      d.properties = d.properties.filter((p) => p.id !== id)
      for (const k of Object.keys(d.saved)) d.saved[k] = (d.saved[k] ?? []).filter((x) => x !== id)
      commit()
    }),
}

export const admin: AdminService = {
  queue: () =>
    run(() => {
      requireRole('admin')
      const d = db()
      return {
        listings: d.properties.filter((p) => p.status === 'pending'),
        agents: d.agents
          .filter((a) => a.status === 'pending')
          .map((a) => ({ ...a, email: d.users.find((u) => u.id === a.userId)?.email ?? '' })),
      }
    }),

  reviewListing: (id, approve, reason) =>
    run(() => {
      requireRole('admin')
      const d = db()
      const p = d.properties.find((x) => x.id === id)
      if (!p) throw new ServiceError('Listing not found.', 'not_found')
      if (!approve && !reason?.trim())
        throw new ServiceError('Add a reason for the agent.', 'invalid')
      p.status = approve ? 'live' : 'rejected'
      p.rejectionReason = approve ? null : (reason ?? '').trim()
      d.notifications.push({
        id: newId('n'),
        userId: p.agentId,
        type: 'listing',
        readAt: null,
        createdAt: new Date().toISOString(),
        payload: {
          title: approve ? 'Listing approved' : 'Listing needs changes',
          body: approve ? `${p.title} is now live.` : `${p.title}: ${p.rejectionReason}`,
          href: '/agent/listings',
        },
      })
      commit()
    }),

  reviewAgent: (userId, approve, reason) =>
    run(() => {
      requireRole('admin')
      const d = db()
      const a = d.agents.find((x) => x.userId === userId)
      const u = d.users.find((x) => x.id === userId)
      if (!a || !u) throw new ServiceError('Agent request not found.', 'not_found')
      if (!approve && !reason?.trim()) throw new ServiceError('Add a reason.', 'invalid')
      a.status = approve ? 'approved' : 'rejected'
      a.rejectionReason = approve ? undefined : (reason ?? '').trim()
      if (approve) u.role = 'agent'
      d.notifications.push({
        id: newId('n'),
        userId,
        type: 'system',
        readAt: null,
        createdAt: new Date().toISOString(),
        payload: {
          title: approve ? 'You are now an agent' : 'Agent request declined',
          body: approve ? 'You can now create listings.' : (reason ?? '').trim(),
          href: approve ? '/agent/listings' : undefined,
        },
      })
      commit()
    }),
}
