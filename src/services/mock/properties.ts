import type { Property, PropertyFilters } from '@/types'
import type { PropertiesService } from '../types'
import { commit, currentUser, db, run, ServiceError } from './db'

export const PAGE_SIZE = 9

const isLive = (p: Property) => p.status === 'live'
const newest = (a: Property, b: Property) => b.createdAt.localeCompare(a.createdAt)

function viewerKey() {
  return currentUser()?.id ?? 'anon'
}

export function filterProperties(all: Property[], f: PropertyFilters): Property[] {
  const q = f.q?.trim().toLowerCase()
  let out = all.filter(isLive).filter((p) => {
    if (q && !`${p.title} ${p.area} ${p.city}`.toLowerCase().includes(q)) return false
    if (f.purpose && p.purpose !== f.purpose) return false
    if (f.type && p.type !== f.type) return false
    if (f.area && p.area !== f.area) return false
    if (f.minPrice !== undefined && p.price < f.minPrice) return false
    if (f.maxPrice !== undefined && p.price > f.maxPrice) return false
    if (f.bedrooms !== undefined && (f.bedrooms >= 5 ? p.bedrooms < 5 : p.bedrooms !== f.bedrooms))
      return false
    if (f.amenities?.length && !f.amenities.every((a) => p.amenities.includes(a))) return false
    return true
  })
  out = [...out].sort(
    f.sort === 'price_asc'
      ? (a, b) => a.price - b.price
      : f.sort === 'price_desc'
        ? (a, b) => b.price - a.price
        : newest,
  )
  return out
}

export const properties: PropertiesService = {
  list: (filters) =>
    run(() => {
      const all = filterProperties(db().properties, filters)
      const page = Math.max(1, filters.page ?? 1)
      return {
        items: all.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
        total: all.length,
        page,
        pageSize: PAGE_SIZE,
      }
    }),

  get: (id) =>
    run(() => {
      const p = db().properties.find((x) => x.id === id)
      const u = currentUser()
      const canSee =
        p && (isLive(p) || p.status === 'rented' || u?.role === 'admin' || u?.id === p.agentId)
      if (!p || !canSee) throw new ServiceError('This property is not available.', 'not_found')
      return p
    }),

  featured: () =>
    run(() =>
      db()
        .properties.filter((p) => isLive(p) && p.isFeatured)
        .sort(newest)
        .slice(0, 6),
    ),

  recommendations: () =>
    run(() => {
      const d = db()
      const key = viewerKey()
      const saved = new Set(d.saved[key] ?? [])
      const seen = [...saved, ...(d.viewed[key] ?? [])]
        .map((id) => d.properties.find((p) => p.id === id))
        .filter((p): p is Property => Boolean(p))
      const live = d.properties.filter(isLive).filter((p) => !saved.has(p.id))
      if (seen.length === 0) return live.sort(newest).slice(0, 6)
      const score = (p: Property) =>
        seen.reduce((s, r) => {
          let n = 0
          if (r.area === p.area) n += 2
          if (r.type === p.type) n += 1
          if (r.purpose === p.purpose) n += 1
          if (p.price >= r.price * 0.5 && p.price <= r.price * 1.5) n += 1
          return s + n
        }, 0)
      return [...live].sort((a, b) => score(b) - score(a) || newest(a, b)).slice(0, 6)
    }),

  similar: (id) =>
    run(() => {
      const d = db()
      const base = d.properties.find((p) => p.id === id)
      if (!base) return []
      return d.properties
        .filter((p) => isLive(p) && p.id !== id)
        .map((p) => ({
          p,
          s:
            (p.area === base.area ? 2 : 0) +
            (p.type === base.type ? 1 : 0) +
            (p.purpose === base.purpose ? 1 : 0),
        }))
        .sort((a, b) => b.s - a.s || newest(a.p, b.p))
        .slice(0, 4)
        .map((x) => x.p)
    }),

  recordView: (id) =>
    run(() => {
      const d = db()
      const key = viewerKey()
      d.viewed[key] = [id, ...(d.viewed[key] ?? []).filter((x) => x !== id)].slice(0, 10)
      commit()
    }),

  areas: () =>
    run(() =>
      [
        ...new Set(
          db()
            .properties.filter(isLive)
            .map((p) => p.area),
        ),
      ].sort(),
    ),
}
