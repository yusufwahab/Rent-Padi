import { z } from 'zod'

export const roleSchema = z.enum(['renter', 'agent', 'admin'])

export const userSchema = z.object({
  id: z.string(),
  firstName: z.string(),
  lastName: z.string(),
  username: z.string(),
  email: z.string(),
  phone: z.string(),
  gender: z.enum(['female', 'male', 'prefer_not_to_say']).nullable(),
  dateOfBirth: z.string().nullable(),
  role: roleSchema,
})

export const agentProfileSchema = z.object({
  userId: z.string(),
  displayName: z.string(),
  title: z.string(),
  bio: z.string(),
  publicPhone: z.string(),
  status: z.enum(['pending', 'approved', 'rejected']),
  rejectionReason: z.string().optional(),
})

export const propertyImageSchema = z.object({
  id: z.string(),
  src: z.string(),
  alt: z.string(),
  position: z.number(),
  isCover: z.boolean(),
})

export const propertySchema = z.object({
  id: z.string(),
  agentId: z.string(),
  title: z.string(),
  description: z.string(),
  purpose: z.enum(['rent', 'shortlet', 'sale']),
  type: z.enum(['flat', 'house', 'duplex', 'room']),
  price: z.number(),
  pricePeriod: z.enum(['year', 'month', 'night']).nullable(),
  bedrooms: z.number(),
  bathrooms: z.number(),
  address: z.string(),
  area: z.string(),
  city: z.string(),
  state: z.string(),
  amenities: z.array(z.string()),
  images: z.array(propertyImageSchema),
  status: z.enum(['draft', 'pending', 'live', 'rejected', 'rented']),
  rejectionReason: z.string().nullable(),
  isFeatured: z.boolean(),
  createdAt: z.string(),
})

export const conversationSchema = z.object({
  id: z.string(),
  propertyId: z.string(),
  renterId: z.string(),
  agentId: z.string(),
})

export const messageSchema = z.object({
  id: z.string(),
  conversationId: z.string(),
  senderId: z.string(),
  body: z.string(),
  image: z.string().nullable(),
  replyToId: z.string().nullable(),
  readAt: z.string().nullable(),
  deletedAt: z.string().nullable(),
  createdAt: z.string(),
  isAutoReply: z.boolean().optional(),
})

export const inspectionSchema = z.object({
  id: z.string(),
  propertyId: z.string(),
  renterId: z.string(),
  scheduledAt: z.string(),
  mode: z.enum(['physical', 'virtual']),
  note: z.string(),
  status: z.enum(['requested', 'accepted', 'declined', 'rescheduled']),
})

export const notificationSchema = z.object({
  id: z.string(),
  userId: z.string(),
  type: z.enum(['message', 'inspection', 'listing', 'system']),
  payload: z.object({ title: z.string(), body: z.string(), href: z.string().optional() }),
  readAt: z.string().nullable(),
  createdAt: z.string(),
})

export const dbSchema = z.object({
  version: z.literal(1),
  users: z.array(userSchema),
  agents: z.array(agentProfileSchema),
  properties: z.array(propertySchema),
  conversations: z.array(conversationSchema),
  messages: z.array(messageSchema),
  inspections: z.array(inspectionSchema),
  notifications: z.array(notificationSchema),
  saved: z.record(z.string(), z.array(z.string())),
  viewed: z.record(z.string(), z.array(z.string())),
  session: z.string().nullable(),
})

export type Db = z.infer<typeof dbSchema>
