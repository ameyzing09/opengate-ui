import { z } from 'zod'

const guestPassStatusSchema = z.enum([
  'UPCOMING',
  'ACTIVE',
  'USED',
  'REVOKED',
  'EXPIRED',
])

export const guestPassSchema = z.object({
  id: z.string(),
  guestName: z.string(),
  status: guestPassStatusSchema,
  validFrom: z.string(),
  validUntil: z.string(),
  createdAt: z.string(),
  usedAt: z.string().optional(),
  revokedAt: z.string().optional(),
  otpCode: z.string().optional(),
  qrPayload: z.string().optional(),
})

export const guestPassListSchema = z.array(guestPassSchema)

export const guestPassListResponseSchema = z.object({
  data: guestPassListSchema,
  version: z.string().optional(),
})

const noticeCategorySchema = z.enum([
  'GENERAL',
  'MAINTENANCE',
  'EMERGENCY',
  'EVENT',
])

export const noticeSchema = z.object({
  id: z.string(),
  title: z.string(),
  body: z.string(),
  category: noticeCategorySchema,
  isPinned: z.boolean(),
  createdAt: z.string(),
  hasRead: z.boolean(),
  readCount: z.number().optional(),
  totalFlats: z.number().optional(),
})

export const noticeReadSchema = z.object({
  noticeId: z.string(),
  hasRead: z.literal(true),
  readAt: z.string(),
})

export const pollOptionSchema = z.object({
  id: z.string(),
  label: z.string(),
  sortOrder: z.number(),
  voteCount: z.number(),
})

export const pollSchema = z.object({
  id: z.string(),
  question: z.string(),
  description: z.string().optional(),
  closesAt: z.string(),
  createdAt: z.string(),
  isClosed: z.boolean(),
  totalVotes: z.number(),
  myFlatVotedOptionId: z.string().nullable(),
  options: z.array(pollOptionSchema),
})

export const auditLogSchema = z.object({
  id: z.string(),
  actorId: z.string().nullable(),
  actorRole: z
    .enum(['CHAIRMAN', 'SECRETARY', 'TREASURER', 'GUARD', 'RESIDENT'])
    .nullable(),
  action: z.string(),
  resource: z.string(),
  metadata: z.record(z.string(), z.unknown()).nullable(),
  createdAt: z.string(),
})

export function paginatedSchema<T extends z.ZodType>(item: T) {
  return z.object({
    items: z.array(item),
    page: z.number(),
    limit: z.number(),
    total: z.number(),
  })
}

export const syncBatchResponseSchema = z.object({
  synced: z.array(
    z
      .object({
        id: z.string(),
        clientIdempotencyKey: z.string(),
      })
      .passthrough(),
  ),
  alreadyExisted: z.array(
    z
      .object({
        id: z.string(),
        clientIdempotencyKey: z.string(),
      })
      .passthrough(),
  ),
  failed: z.array(
    z.object({
      clientIdempotencyKey: z.string(),
      reason: z.string(),
    }),
  ),
})

export type GuestPass = z.infer<typeof guestPassSchema>
export type Notice = z.infer<typeof noticeSchema>
export type Poll = z.infer<typeof pollSchema>
export type AuditLog = z.infer<typeof auditLogSchema>
