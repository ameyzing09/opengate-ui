import { z } from 'zod'

export const governanceDocCategorySchema = z.enum([
  'REGISTRATION_CERT',
  'BYLAWS',
  'BLUEPRINT',
  'AGM_MINUTES',
  'SGM_MINUTES',
  'AMC_CONTRACT',
  'BANK_STATEMENT',
  'OTHER',
])

export const governanceDocVisibilitySchema = z.enum([
  'PUBLIC',
  'COMMITTEE_ONLY',
])

export const committeeOfficeRoleSchema = z.enum([
  'CHAIRMAN',
  'SECRETARY',
  'TREASURER',
])

export const governanceDocumentSchema = z.object({
  id: z.string(),
  title: z.string(),
  category: governanceDocCategorySchema,
  visibility: governanceDocVisibilitySchema,
  fileName: z.string(),
  mimeType: z.string(),
  sizeBytes: z.number(),
  notes: z.string().nullable(),
  documentDate: z.string().nullable(),
  isArchived: z.boolean(),
  createdAt: z.string(),
})

export const eligibleHandoverUserSchema = z.object({
  id: z.string(),
  displayName: z.string(),
  role: z.enum(['CHAIRMAN', 'SECRETARY', 'TREASURER', 'RESIDENT']),
  flatLabel: z.string().nullable(),
})

export const committeeHandoverSchema = z.object({
  id: z.string(),
  roleTransferred: committeeOfficeRoleSchema,
  fromUserId: z.string(),
  toUserId: z.string(),
  initiatedByUserId: z.string(),
  handoverNote: z.string(),
  effectiveAt: z.string(),
})

export type GovernanceDocCategory = z.infer<typeof governanceDocCategorySchema>
export type GovernanceDocVisibility = z.infer<
  typeof governanceDocVisibilitySchema
>
export type GovernanceDocument = z.infer<typeof governanceDocumentSchema>
export type CommitteeHandover = z.infer<typeof committeeHandoverSchema>
export type CommitteeOfficeRole = z.infer<typeof committeeOfficeRoleSchema>
export type EligibleHandoverUser = z.infer<typeof eligibleHandoverUserSchema>
