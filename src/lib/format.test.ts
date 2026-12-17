import { describe, expect, it } from 'vitest'
import { formatNaira, initials, periodLabel, dayLabel } from './format'
import { safeRedirect } from './safeRedirect'

describe('formatNaira', () => {
  it('uses the naira sign and commas', () => {
    expect(formatNaira(1_500_000)).toBe('₦1,500,000')
    expect(formatNaira(800000)).toBe('₦800,000')
  })
  it('labels the period', () => {
    expect(periodLabel('night')).toBe('/ night')
    expect(periodLabel(null)).toBe('')
  })
})

describe('helpers', () => {
  it('builds initials', () => {
    expect(initials('Tolani Adeyemi')).toBe('TA')
    expect(initials('Madonna')).toBe('M')
  })
  it('labels days', () => {
    const now = new Date('2026-05-10T12:00:00')
    expect(dayLabel('2026-05-10T08:00:00', now)).toBe('Today')
    expect(dayLabel('2026-05-09T08:00:00', now)).toBe('Yesterday')
  })
})

describe('safeRedirect', () => {
  it('accepts internal paths', () => {
    expect(safeRedirect('/properties/p-1?x=1')).toBe('/properties/p-1?x=1')
  })
  it('rejects external or malformed targets', () => {
    for (const bad of [
      'https://evil.test',
      '//evil.test',
      '/\\evil.test',
      'javascript:alert(1)',
      '',
      null,
      undefined,
    ]) {
      expect(safeRedirect(bad as string | null | undefined)).toBe('/home')
    }
  })
})
