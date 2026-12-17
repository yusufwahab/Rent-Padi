/**
 * The one place that chooses which implementation the app uses.
 * To connect a real backend, export implementations of the interfaces in ./types from here.
 */
import type { Services } from './types'
import { auth } from './mock/auth'
import { properties } from './mock/properties'
import { saved } from './mock/saved'
import { messages } from './mock/messages'
import { inspections } from './mock/inspections'
import { profile, notifications, media } from './mock/profile'
import { agent, admin } from './mock/agent'

export const services: Services = {
  auth,
  properties,
  saved,
  messages,
  inspections,
  profile,
  notifications,
  agent,
  admin,
  media,
}

export { ServiceError, devFlags } from './mock/db'
export * from './types'
