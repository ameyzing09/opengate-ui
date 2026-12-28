import { describe, expect, it } from 'vitest'
import {
  bookingDateBounds,
  buildSlotsForDay,
  clampDateKey,
} from '@src/features/amenities/amenitySlotUtils'

const CLUBHOUSE = {
  id: '5eed0006-0000-4000-8000-000000000001',
  name: 'Clubhouse Hall',
  description: null,
  location: null,
  openMinute: 360,
  closeMinute: 1320,
  slotDurationMinutes: 60,
  maxBookingHours: 4,
  maxAdvanceDays: 30,
  isActive: true,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
}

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

describe('buildSlotsForDay', () => {
  it('marks IST clubhouse hours occupied for a seed-style booking', () => {
    const bookings = [
      {
        id: '5eed0008-0000-4000-8000-000000000001',
        amenityId: CLUBHOUSE.id,
        startsAt: '2026-12-31T04:30:00.000Z',
        endsAt: '2026-12-31T06:30:00.000Z',
        status: 'CONFIRMED' as const,
        isOwnFlat: false,
      },
    ]
    const slots = buildSlotsForDay(CLUBHOUSE, '2026-12-31', bookings)
    const ten = slots.find((s) => s.startsAt === '2026-12-31T04:30:00.000Z')
    const eleven = slots.find((s) => s.startsAt === '2026-12-31T05:30:00.000Z')
    expect(ten?.booking?.id).toBe(bookings[0]?.id)
    expect(eleven?.booking?.id).toBe(bookings[0]?.id)
    expect(
      slots.find((s) => s.startsAt === '2026-12-31T03:30:00.000Z')?.booking,
    ).toBeUndefined()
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
