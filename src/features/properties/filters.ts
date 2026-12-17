import type { Purpose, PropertyFilters, PropertyType } from '@/types'

const purposes: Purpose[] = ['rent', 'shortlet', 'sale']
const types: PropertyType[] = ['flat', 'house', 'duplex', 'room']
const sorts = ['newest', 'price_asc', 'price_desc'] as const

const num = (v: string | null) => {
  if (v === null || v === '') return undefined
  const n = Number(v)
  return Number.isFinite(n) && n >= 0 ? n : undefined
}

export function parseFilters(p: URLSearchParams): PropertyFilters {
  const purpose = p.get('purpose') as Purpose | null
  const type = p.get('type') as PropertyType | null
  const sort = p.get('sort') as (typeof sorts)[number] | null
  return {
    q: p.get('q') || undefined,
    purpose: purpose && purposes.includes(purpose) ? purpose : undefined,
    type: type && types.includes(type) ? type : undefined,
    area: p.get('area') || undefined,
    minPrice: num(p.get('min')),
    maxPrice: num(p.get('max')),
    bedrooms: num(p.get('beds')),
    amenities: p.get('amen') ? p.get('amen')!.split('|').filter(Boolean) : undefined,
    sort: sort && sorts.includes(sort) ? sort : 'newest',
    page: Math.max(1, Math.floor(num(p.get('page')) ?? 1)),
  }
}

export function toParams(f: PropertyFilters): URLSearchParams {
  const p = new URLSearchParams()
  if (f.q) p.set('q', f.q)
  if (f.purpose) p.set('purpose', f.purpose)
  if (f.type) p.set('type', f.type)
  if (f.area) p.set('area', f.area)
  if (f.minPrice !== undefined) p.set('min', String(f.minPrice))
  if (f.maxPrice !== undefined) p.set('max', String(f.maxPrice))
  if (f.bedrooms !== undefined) p.set('beds', String(f.bedrooms))
  if (f.amenities?.length) p.set('amen', f.amenities.join('|'))
  if (f.sort && f.sort !== 'newest') p.set('sort', f.sort)
  if (f.page && f.page > 1) p.set('page', String(f.page))
  return p
}
