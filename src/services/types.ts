import type {
  AgentProfile,
  AppNotification,
  ConversationSummary,
  Gender,
  Inspection,
  InspectionMode,
  InspectionStatus,
  InspectionView,
  Message,
  Page,
  Property,
  PropertyFilters,
  PropertyType,
  PricePeriod,
  Purpose,
  Role,
  User,
} from '@/types'

export interface SignupInput {
  name: string
  email: string
  password: string
  role: 'renter' | 'agent'
}

export interface AuthService {
  getSession(): Promise<User | null>
  login(email: string, password: string): Promise<User>
  signup(input: SignupInput): Promise<User>
  logout(): Promise<void>
  requestPasswordReset(email: string): Promise<void>
  resetPassword(password: string): Promise<void>
  /** Demo panel only. */
  switchDemoAccount(role: Role): Promise<User>
  resetDemoData(): Promise<void>
}

export interface PropertiesService {
  list(filters: PropertyFilters): Promise<Page<Property>>
  get(id: string): Promise<Property>
  featured(): Promise<Property[]>
  recommendations(): Promise<Property[]>
  similar(id: string): Promise<Property[]>
  recordView(id: string): Promise<void>
  areas(): Promise<string[]>
}

export interface SavedService {
  list(): Promise<Property[]>
  ids(): Promise<string[]>
  toggle(propertyId: string): Promise<boolean>
}

export interface SendMessageInput {
  body: string
  image?: string | null
  replyToId?: string | null
}

export interface MessagesService {
  conversations(): Promise<ConversationSummary[]>
  conversation(id: string): Promise<ConversationSummary>
  messages(conversationId: string): Promise<Message[]>
  start(propertyId: string): Promise<string>
  send(conversationId: string, input: SendMessageInput): Promise<Message>
  remove(messageId: string): Promise<void>
  markRead(conversationId: string): Promise<void>
  unreadCount(): Promise<number>
}

export interface InspectionRequestInput {
  propertyId: string
  scheduledAt: string
  mode: InspectionMode
  note: string
}

export interface InspectionsService {
  request(input: InspectionRequestInput): Promise<Inspection>
  mine(): Promise<InspectionView[]>
  forAgent(): Promise<InspectionView[]>
  respond(
    id: string,
    status: Exclude<InspectionStatus, 'requested'>,
    newTime?: string,
  ): Promise<void>
}

export interface ProfileUpdate {
  firstName: string
  lastName: string
  phone: string
  gender: Gender | null
  dateOfBirth: string | null
}

export interface ProfileService {
  get(): Promise<User>
  update(input: ProfileUpdate): Promise<User>
}

export interface NotificationsService {
  list(): Promise<AppNotification[]>
  markAllRead(): Promise<void>
  unreadCount(): Promise<number>
}

export interface ListingInput {
  id?: string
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
  amenities: string[]
  images: Property['images']
}

export interface AgentWithStats extends AgentProfile {
  listingCount: number
}

export interface AgentService {
  directory(): Promise<AgentWithStats[]>
  profile(userId: string): Promise<{ agent: AgentProfile; listings: Property[] }>
  myProfile(): Promise<AgentProfile | null>
  myListings(): Promise<Property[]>
  myListing(id: string): Promise<Property>
  saveListing(input: ListingInput, submit: boolean): Promise<Property>
  setRented(id: string, rented: boolean): Promise<void>
  removeListing(id: string): Promise<void>
}

export interface AdminQueue {
  listings: Property[]
  agents: Array<AgentProfile & { email: string }>
}

export interface AdminService {
  queue(): Promise<AdminQueue>
  reviewListing(id: string, approve: boolean, reason?: string): Promise<void>
  reviewAgent(userId: string, approve: boolean, reason?: string): Promise<void>
}

export interface MediaService {
  upload(file: File): Promise<string>
  resolve(src: string): Promise<string | null>
}

export interface Services {
  auth: AuthService
  properties: PropertiesService
  saved: SavedService
  messages: MessagesService
  inspections: InspectionsService
  profile: ProfileService
  notifications: NotificationsService
  agent: AgentService
  admin: AdminService
  media: MediaService
}
