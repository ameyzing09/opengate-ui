import { z } from 'zod'

const bookingStatusSchema = z.enum(['CONFIRMED', 'CANCELLED'])

export const amenitySchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().nullable(),
  location: z.string().nullable(),
  openMinute: z.number(),
  closeMinute: z.number(),
  slotDurationMinutes: z.number(),
  maxBookingHours: z.number(),
  maxAdvanceDays: z.number(),
  isActive: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
})

export const amenityBookingSchema = z.object({
  id: z.string(),
  amenityId: z.string(),
  startsAt: z.string(),
  endsAt: z.string(),
  status: bookingStatusSchema,
  isOwnFlat: z.boolean(),
  wing: z.string().optional(),
  flatNumber: z.string().optional(),
  purpose: z.string().nullable().optional(),
})

export type Amenity = z.infer<typeof amenitySchema>
export type AmenityBooking = z.infer<typeof amenityBookingSchema>
export type AmenityBookingStatus = z.infer<typeof bookingStatusSchema>
