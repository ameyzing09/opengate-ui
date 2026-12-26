import { z } from 'zod'

const entryTypeSchema = z.enum([
  'VISITOR',
  'DELIVERY',
  'DAILY_HELP',
  'CHILD_EXIT',
])

const entryStatusSchema = z.enum([
  'PENDING',
  'APPROVED',
  'DENIED',
  'LEAVE_AT_GATE',
  'EXPIRED',
])

const deliveryPartnerSchema = z.enum([
  'SWIGGY',
  'AMAZON',
  'BLINKIT',
  'ZOMATO',
  'OTHER',
])

export const gateEntrySchema = z.object({
  id: z.string(),
  clientIdempotencyKey: z.string(),
  flatId: z.string(),
  wing: z.string().optional(),
  flatNumber: z.string().optional(),
  entryType: entryTypeSchema,
  status: entryStatusSchema,
  visitorName: z.string().optional(),
  deliveryPartner: deliveryPartnerSchema.optional(),
  vehicleNumber: z.string().optional(),
  note: z.string().optional(),
  hasPhoto: z.boolean().default(false),
  isHighPriority: z.boolean(),
  isOfflineCaptured: z.boolean(),
  clientCapturedAt: z.string(),
  decidedAt: z.string().optional(),
  createdAt: z.string(),
})

export const gateEntryListSchema = z.array(gateEntrySchema)

export const gatePendingListResponseSchema = z.object({
  data: gateEntryListSchema,
})

export const flatDirectoryItemSchema = z.object({
  flatId: z.string(),
  wing: z.string(),
  flatNumber: z.string(),
  occupancyStatus: z.enum(['OCCUPIED', 'VACANT']),
})

export const flatsDirectoryResponseSchema = z.object({
  items: z.array(flatDirectoryItemSchema),
  updatedAt: z.string(),
})

export type GateEntry = z.infer<typeof gateEntrySchema>
export type FlatDirectoryItem = z.infer<typeof flatDirectoryItemSchema>
