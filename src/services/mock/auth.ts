import type { AuthService } from '../types'
import { site } from '@/config/site'
import { commit, db, newId, resetDemoData, run, runAsync, ServiceError } from './db'
import { ids } from '@/mocks/seed'

const demoIds = { renter: ids.renter, agent: ids.agentTola, admin: ids.admin } as const

export const auth: AuthService = {
  getSession: () =>
    run(() => {
      const d = db()
      return d.users.find((u) => u.id === d.session) ?? null
    }),

  login: (email, password) =>
    run(() => {
      const d = db()
      const user = d.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase())
      // Passwords are never stored. Every account accepts the one documented demo password.
      if (!user || password !== site.demoPassword) {
        throw new ServiceError('Incorrect email or password', 'invalid_credentials')
      }
      d.session = user.id
      commit()
      return user
    }),

  signup: (input) =>
    run(() => {
      const d = db()
      const email = input.email.trim().toLowerCase()
      if (d.users.some((u) => u.email.toLowerCase() === email)) {
        throw new ServiceError(
          'An account with this email already exists. Try logging in.',
          'email_taken',
        )
      }
      const [first = '', ...rest] = input.name.trim().split(/\s+/)
      const id = newId('u')
      const base =
        (email.split('@')[0] ?? 'user').replace(/[^a-z0-9]/gi, '').toLowerCase() || 'user'
      const user = {
        id,
        firstName: first,
        lastName: rest.join(' '),
        username: d.users.some((u) => u.username === base) ? `${base}${d.users.length}` : base,
        email,
        phone: '',
        gender: null,
        dateOfBirth: null,
        role: 'renter' as const,
      }
      d.users.push(user)
      if (input.role === 'agent') {
        d.agents.push({
          userId: id,
          displayName: input.name.trim(),
          title: 'Agent or landlord',
          bio: '',
          publicPhone: '',
          status: 'pending',
        })
        d.notifications.push({
          id: newId('n'),
          userId: id,
          type: 'system',
          payload: {
            title: 'Agent request received',
            body: 'An admin will review your request. You can use Rentpadi as a renter in the meantime.',
          },
          readAt: null,
          createdAt: new Date().toISOString(),
        })
      }
      d.session = id
      commit()
      return user
    }),

  logout: () =>
    run(() => {
      db().session = null
      commit()
    }),

  // No email is sent: the demo shows the flow only.
  requestPasswordReset: () => run(() => undefined),
  resetPassword: () => run(() => undefined),

  switchDemoAccount: (role) =>
    run(() => {
      const d = db()
      const user = d.users.find((u) => u.id === demoIds[role])
      if (!user) throw new ServiceError('Demo account missing')
      d.session = user.id
      commit()
      return user
    }),

  resetDemoData: () => runAsync(resetDemoData),
}
