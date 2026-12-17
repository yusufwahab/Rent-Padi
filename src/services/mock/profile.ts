import type { NotificationsService, ProfileService, MediaService } from '../types'
import { commit, db, requireUser, run, runAsync } from './db'
import { loadPhoto, savePhoto } from '@/lib/photos'

export const profile: ProfileService = {
  get: () => run(() => requireUser()),
  update: (input) =>
    run(() => {
      const u = requireUser()
      Object.assign(u, input)
      const a = db().agents.find((x) => x.userId === u.id)
      if (a) a.displayName = `${u.firstName} ${u.lastName}`.trim()
      commit()
      return u
    }),
}

export const notifications: NotificationsService = {
  list: () =>
    run(() => {
      const u = requireUser()
      return db()
        .notifications.filter((n) => n.userId === u.id)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    }),
  markAllRead: () =>
    run(() => {
      const u = requireUser()
      const now = new Date().toISOString()
      for (const n of db().notifications) if (n.userId === u.id && !n.readAt) n.readAt = now
      commit()
    }),
  unreadCount: () =>
    run(() => {
      const u = requireUser()
      return db().notifications.filter((n) => n.userId === u.id && !n.readAt).length
    }),
}

export const media: MediaService = {
  upload: (file) => runAsync(() => savePhoto(file)),
  resolve: (src) => loadPhoto(src),
}
