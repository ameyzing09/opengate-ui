import { z } from 'zod'

const categorySchema = z.enum([
  'PLUMBING',
  'ELECTRICAL',
  'LIFT',
  'HOUSEKEEPING',
  'SECURITY',
  'OTHER',
])
const prioritySchema = z.enum(['LOW', 'MEDIUM', 'HIGH'])
const statusSchema = z.enum([
  'OPEN',
  'IN_PROGRESS',
  'ESCALATED',
  'RESOLVED',
  'CLOSED',
  'CANCELLED',
])

export const helpdeskTicketSchema = z.object({
  id: z.string(),
  ticketNumber: z.string(),
  flatId: z.string(),
  wing: z.string(),
  flatNumber: z.string(),
  category: categorySchema,
  priority: prioritySchema,
  status: statusSchema,
  title: z.string(),
  description: z.string(),
  hasIssuePhoto: z.boolean(),
  hasResolutionPhoto: z.boolean(),
  assignedToName: z.string().nullable(),
  resolutionNote: z.string().nullable(),
  resolvedAt: z.string().nullable(),
  rating: z.number().nullable(),
  ratingComment: z.string().nullable(),
  ratedAt: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
})

export const helpdeskPhotoUploadSchema = z.object({
  photoToken: z.string(),
})

export type HelpdeskTicket = z.infer<typeof helpdeskTicketSchema>
export type HelpdeskCategory = z.infer<typeof categorySchema>
export type HelpdeskPriority = z.infer<typeof prioritySchema>
export type HelpdeskStatus = z.infer<typeof statusSchema>
export type HelpdeskPhotoKind = 'issue' | 'resolution'
