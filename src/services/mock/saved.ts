import type { SavedService } from '../types'
import { commit, db, requireUser, run } from './db'

export const saved: SavedService = {
  list: () =>
    run(() => {
      const u = requireUser()
      const d = db()
      return (d.saved[u.id] ?? [])
        .map((id) => d.properties.find((p) => p.id === id))
        .filter((p): p is NonNullable<typeof p> => Boolean(p) && p?.status === 'live')
    }),

  ids: () => run(() => db().saved[db().session ?? ''] ?? []),

  toggle: (propertyId) =>
    run(() => {
      const u = requireUser()
      const d = db()
      const list = d.saved[u.id] ?? []
      const has = list.includes(propertyId)
      d.saved[u.id] = has ? list.filter((x) => x !== propertyId) : [propertyId, ...list]
      commit()
      return !has
    }),
}
