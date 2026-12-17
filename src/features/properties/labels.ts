import type { Purpose, PropertyType } from '@/types'

export const purposeLabel: Record<Purpose, string> = {
  rent: 'Rent',
  shortlet: 'Shortlets',
  sale: 'For Sale',
}
export const typeLabel: Record<PropertyType, string> = {
  flat: 'Flat',
  house: 'House',
  duplex: 'Duplex',
  room: 'Room',
}
