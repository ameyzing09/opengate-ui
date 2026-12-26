import type { Amenity } from '@src/core/api/amenitySchemas'
import type { AmenityBooking } from '@src/core/api/amenitySchemas'

export type SlotRow = {
  startsAt: string
  endsAt: string
  booking?: AmenityBooking
}

export function formatDateKey(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function addDays(base: Date, delta: number): Date {
  const next = new Date(base)
  next.setDate(next.getDate() + delta)
  return next
}

export function bookingDateBounds(
  anchor: Date,
  maxAdvanceDays: number,
): { min: string; max: string } {
  const days = Math.max(0, Math.floor(maxAdvanceDays))
  return {
    min: formatDateKey(anchor),
    max: formatDateKey(addDays(anchor, days)),
  }
}

export function clampDateKey(key: string, min: string, max: string): string {
  if (key < min) return min
  if (key > max) return max
  return key
}

export function buildSlotsForDay(
  amenity: Amenity,
  dateKey: string,
  bookings: AmenityBooking[],
): SlotRow[] {
  const [y, m, d] = dateKey.split('-').map(Number)
  const dayStart = new Date(y ?? 0, (m ?? 1) - 1, d ?? 1, 0, 0, 0, 0)
  const slots: SlotRow[] = []
  let minute = amenity.openMinute
  while (minute + amenity.slotDurationMinutes <= amenity.closeMinute) {
    const start = new Date(dayStart)
    start.setMinutes(minute)
    const end = new Date(dayStart)
    end.setMinutes(minute + amenity.slotDurationMinutes)
    const startsAt = start.toISOString()
    const endsAt = end.toISOString()
    const booking = bookings.find(
      (b) =>
        b.status === 'CONFIRMED' && b.startsAt < endsAt && b.endsAt > startsAt,
    )
    slots.push({ startsAt, endsAt, booking })
    minute += amenity.slotDurationMinutes
  }
  return slots
}

export function formatSlotTime(iso: string): string {
  return new Date(iso).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  })
}
