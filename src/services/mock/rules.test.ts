import { beforeEach, describe, expect, it } from 'vitest'
import { services } from '@/services'
import { resetDemoData } from './db'
import { filterProperties } from './properties'
import { db } from './db'

beforeEach(async () => {
  localStorage.clear()
  await resetDemoData()
})

describe('mock service rules', () => {
  it('only returns live listings publicly', async () => {
    const all = await services.properties.list({})
    expect(all.items.every((p) => p.status === 'live')).toBe(true)
    await expect(services.properties.get('p-15')).rejects.toThrow()
  })

  it('does not reveal whether an account exists', async () => {
    await expect(services.auth.login('nobody@x.test', 'whatever1')).rejects.toThrow(
      'Incorrect email or password',
    )
    await expect(services.auth.login('renter@rentpadi.test', 'wrong-pass')).rejects.toThrow(
      'Incorrect email or password',
    )
  })

  it('sign-up as agent creates a pending request, not agent access', async () => {
    const u = await services.auth.signup({
      name: 'New Agent',
      email: 'new@x.test',
      password: 'abcdefgh',
      role: 'agent',
    })
    expect(u.role).toBe('renter')
    expect((await services.agent.myProfile())?.status).toBe('pending')
    await expect(services.agent.myListings()).rejects.toThrow()
    expect(JSON.stringify(localStorage)).not.toContain('abcdefgh')
  })

  it('requires login to save and message', async () => {
    await expect(services.saved.toggle('p-1')).rejects.toThrow('log in')
  })

  it('new listings start pending and appear only after admin approval', async () => {
    await services.auth.switchDemoAccount('agent')
    const p = await services.agent.saveListing(
      {
        title: 'Test flat',
        description: 'x'.repeat(40),
        purpose: 'rent',
        type: 'flat',
        price: 1,
        pricePeriod: 'year',
        bedrooms: 1,
        bathrooms: 1,
        address: 'a',
        area: 'Ikeja',
        city: 'Lagos',
        amenities: [],
        images: [{ id: 'i', src: 'x.webp', alt: 'x', position: 0, isCover: true }],
      },
      true,
    )
    expect(p.status).toBe('pending')
    expect((await services.properties.list({ q: 'Test flat' })).total).toBe(0)
    await services.auth.switchDemoAccount('admin')
    await services.admin.reviewListing(p.id, true)
    expect((await services.properties.list({ q: 'Test flat' })).total).toBe(1)
  })

  it('changing key details on a live listing sends it back to pending', async () => {
    await services.auth.switchDemoAccount('agent')
    const p = await services.agent.myListing('p-1')
    const input = { ...p, price: p.price + 1 }
    const saved = await services.agent.saveListing(input, false)
    expect(saved.status).toBe('pending')
  })

  it('agents cannot edit other agents’ listings', async () => {
    await services.auth.switchDemoAccount('agent')
    await expect(services.agent.myListing('p-5')).rejects.toThrow()
  })

  it('renters cannot use admin or agent services', async () => {
    await services.auth.switchDemoAccount('renter')
    await expect(services.admin.queue()).rejects.toThrow()
    await expect(services.agent.myListings()).rejects.toThrow()
  })

  it('persists saved homes to localStorage', async () => {
    await services.auth.switchDemoAccount('renter')
    await services.saved.toggle('p-3')
    const stored = JSON.parse(localStorage.getItem('rentpadi:db:v1') ?? '{}')
    expect(stored.saved['u-renter']).toContain('p-3')
  })
})

describe('filterProperties', () => {
  it('filters by keyword, purpose, price and amenities and sorts', () => {
    const props = db().properties
    expect(filterProperties(props, { q: 'aguda' }).map((p) => p.id)).toEqual(['p-2'])
    expect(
      filterProperties(props, { purpose: 'shortlet' }).every((p) => p.purpose === 'shortlet'),
    ).toBe(true)
    const cheap = filterProperties(props, { maxPrice: 1_000_000, sort: 'price_asc' })
    expect(cheap.map((p) => p.price)).toEqual([...cheap.map((p) => p.price)].sort((a, b) => a - b))
    expect(
      filterProperties(props, { amenities: ['Swimming pool'] }).every((p) =>
        p.amenities.includes('Swimming pool'),
      ),
    ).toBe(true)
  })
})
