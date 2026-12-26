import { describe, expect, it } from 'vitest'
import {
  bookingDateBounds,
  clampDateKey,
} from '@src/features/amenities/amenitySlotUtils'

describe('bookingDateBounds', () => {
  it('spans today through maxAdvanceDays inclusive', () => {
    const anchor = new Date(2026, 11, 27)
    expect(bookingDateBounds(anchor, 30)).toEqual({
      min: '2026-12-27',
      max: '2027-01-26',
    })
  })

  it('treats a negative window as today only', () => {
    const anchor = new Date(2026, 11, 27)
    expect(bookingDateBounds(anchor, -4)).toEqual({
      min: '2026-12-27',
      max: '2026-12-27',
    })
  })
})

describe('clampDateKey', () => {
  it('keeps an in-range key and clamps outside dates', () => {
    expect(clampDateKey('2027-01-15', '2026-12-27', '2027-01-26')).toBe(
      '2027-01-15',
    )
    expect(clampDateKey('2026-12-01', '2026-12-27', '2027-01-26')).toBe(
      '2026-12-27',
    )
    expect(clampDateKey('2027-02-01', '2026-12-27', '2027-01-26')).toBe(
      '2027-01-26',
    )
  })
})
