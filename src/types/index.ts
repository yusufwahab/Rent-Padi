export type Role = 'renter' | 'agent' | 'admin'
export type Purpose = 'rent' | 'shortlet' | 'sale'
export type PropertyType = 'flat' | 'house' | 'duplex' | 'room'
export type PricePeriod = 'year' | 'month' | 'night'
export type ListingStatus = 'draft' | 'pending' | 'live' | 'rejected' | 'rented'
export type AgentStatus = 'pending' | 'approved' | 'rejected'
export type InspectionMode = 'physical' | 'virtual'
export type InspectionStatus = 'requested' | 'accepted' | 'declined' | 'rescheduled'
export type Gender = 'female' | 'male' | 'prefer_not_to_say'

export interface User {
  id: string
  firstName: string
  lastName: string
  username: string
  email: string
  phone: string
  gender: Gender | null
  dateOfBirth: string | null
  role: Role
}

export interface AgentProfile {
  userId: string
  displayName: string
  title: string
  bio: string
  publicPhone: string
  status: AgentStatus
  rejectionReason?: string
}

export interface PropertyImage {
  id: string
  /** Bundled asset URL, or `idb:<id>` for a photo uploaded in the browser. */
  src: string
  alt: string
  position: number
  isCover: boolean
}

export interface Property {
  id: string
  agentId: string
  title: string
  description: string
  purpose: Purpose
  type: PropertyType
  price: number
  pricePeriod: PricePeriod | null
  bedrooms: number
  bathrooms: number
  address: string
  area: string
  city: string
  state: string
  amenities: string[]
  images: PropertyImage[]
  status: ListingStatus
  rejectionReason: string | null
  isFeatured: boolean
  createdAt: string
}

export interface Conversation {
  id: string
  propertyId: string
  renterId: string
  agentId: string
}

export type DeliveryState = 'sent' | 'failed'

export interface Message {
  id: string
  conversationId: string
  senderId: string
  body: string
  image: string | null
  replyToId: string | null
  readAt: string | null
  deletedAt: string | null
  createdAt: string
  /** True for the labelled automatic demo reply. */
  isAutoReply?: boolean
}

export interface Inspection {
  id: string
  propertyId: string
  renterId: string
  scheduledAt: string
  mode: InspectionMode
  note: string
  status: InspectionStatus
}

export interface AppNotification {
  id: string
  userId: string
  type: 'message' | 'inspection' | 'listing' | 'system'
  payload: { title: string; body: string; href?: string }
  readAt: string | null
  createdAt: string
}

export interface PropertyFilters {
  q?: string
  purpose?: Purpose
  type?: PropertyType
  area?: string
  minPrice?: number
  maxPrice?: number
  bedrooms?: number
  amenities?: string[]
  sort?: 'newest' | 'price_asc' | 'price_desc'
  page?: number
}

export interface Page<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
}

export interface ConversationSummary extends Conversation {
  property: Pick<Property, 'id' | 'title' | 'area' | 'city' | 'price' | 'pricePeriod'> & {
    cover: PropertyImage | null
  }
  counterpart: { id: string; name: string }
  lastMessage: Message | null
  unread: number
}

export interface InspectionView extends Inspection {
  property: Pick<Property, 'id' | 'title' | 'area' | 'city'>
  renterName: string
}
