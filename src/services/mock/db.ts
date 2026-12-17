import { dbSchema, type Db } from '@/types/schemas'
import { readJson, removeKey, writeJson } from '@/lib/storage'
import { clearPhotos } from '@/lib/photos'
import {
  seedAgents,
  seedConversations,
  seedInspections,
  seedMessages,
  seedNotifications,
  seedProperties,
  seedSaved,
  seedUsers,
} from '@/mocks/seed'

const KEY = 'rentpadi:db:v1'
const FAIL_KEY = 'rentpadi:dev:fail'
const SLOW_KEY = 'rentpadi:dev:slow'

function seed(): Db {
  return structuredClone({
    version: 1 as const,
    users: seedUsers,
    agents: seedAgents,
    properties: seedProperties,
    conversations: seedConversations,
    messages: seedMessages,
    inspections: seedInspections,
    notifications: seedNotifications,
    saved: seedSaved,
    viewed: {},
    session: null,
  })
}

let cache: Db | null = null

export function db(): Db {
  if (!cache) cache = readJson(KEY, dbSchema) ?? seed()
  return cache
}

/** Persist after mutating the object returned by `db()`. */
export function commit(): void {
  writeJson(KEY, db())
}

export async function resetDemoData(): Promise<void> {
  cache = seed()
  removeKey(KEY)
  commit()
  await clearPhotos()
}

export const newId = (prefix: string) => `${prefix}-${crypto.randomUUID().slice(0, 8)}`

/* ---- development-only helpers: simulated latency and errors ---- */

export class ServiceError extends Error {
  readonly code: string
  constructor(message: string, code = 'error') {
    super(message)
    this.name = 'ServiceError'
    this.code = code
  }
}

export const devFlags = {
  get failing(): boolean {
    return import.meta.env.DEV && localStorage.getItem(FAIL_KEY) === '1'
  },
  setFailing(on: boolean) {
    if (on) localStorage.setItem(FAIL_KEY, '1')
    else localStorage.removeItem(FAIL_KEY)
  },
}

const baseDelay = () =>
  import.meta.env.MODE === 'test' ? 0 : localStorage.getItem(SLOW_KEY) === '1' ? 1200 : 350

/** Wraps a mock call with a short delay, and an optional simulated failure in development. */
export async function run<T>(fn: () => T): Promise<T> {
  await new Promise((r) => setTimeout(r, baseDelay() + Math.random() * 150))
  if (devFlags.failing)
    throw new ServiceError('Something went wrong. Please try again.', 'simulated')
  const out = fn()
  return structuredClone(out)
}

export async function runAsync<T>(fn: () => Promise<T>): Promise<T> {
  await new Promise((r) => setTimeout(r, baseDelay() + Math.random() * 150))
  if (devFlags.failing)
    throw new ServiceError('Something went wrong. Please try again.', 'simulated')
  return fn()
}

export function currentUser() {
  const d = db()
  return d.users.find((u) => u.id === d.session) ?? null
}

export function requireUser() {
  const u = currentUser()
  if (!u) throw new ServiceError('Please log in to continue.', 'unauthenticated')
  return u
}

export function requireRole(...roles: Array<'renter' | 'agent' | 'admin'>) {
  const u = requireUser()
  if (!roles.includes(u.role))
    throw new ServiceError('You do not have access to this.', 'forbidden')
  return u
}
