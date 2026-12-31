import { z } from 'zod'

export const societyInfoSchema = z.object({
  isBootstrapped: z.boolean(),
  societyName: z.string().optional(),
  societyCode: z.string().optional(),
  defaultLocale: z.string(),
  minMobileVersion: z.string(),
  selfRegistrationEnabled: z.boolean(),
})

export const foundingOfficerSchema = z.object({
  displayName: z.string().min(1).max(120),
  phone: z.string().max(20).optional(),
  email: z.string().email().max(120).optional(),
  password: z.string().min(8).max(72),
})

export const bootstrapAmenitySchema = z.object({
  name: z.string().min(1).max(80),
  description: z.string().max(500).optional(),
  location: z.string().max(120).optional(),
  openMinute: z.number().int().min(0).max(1439),
  closeMinute: z.number().int().min(1).max(1440),
})

export const bootstrapSocietySchema = z.object({
  societyName: z.string().min(1).max(120),
  societyCode: z.string().regex(/^[A-Z0-9]{6,12}$/),
  registrationNumber: z.string().max(80).optional(),
  address: z.string().max(300).optional(),
  publicBaseUrl: z.string().min(1).max(200),
  defaultLocale: z.string().max(12).optional(),
  gateNames: z.array(z.string()),
  selfRegistrationEnabled: z.boolean().optional(),
  chairman: foundingOfficerSchema,
  secretary: foundingOfficerSchema.optional(),
  treasurer: foundingOfficerSchema.optional(),
  amenities: z.array(bootstrapAmenitySchema).optional(),
})

export const bootstrapResultSchema = z.object({
  societyCode: z.string(),
})

export const structurePatternSchema = z.enum(['FLOOR_UNIT', 'SEQUENTIAL'])

export const structurePlanSchema = z.object({
  wings: z.array(z.string()).min(1).max(40),
  startFloor: z.number().int().min(0).max(80),
  endFloor: z.number().int().min(0).max(80),
  flatsPerFloor: z.number().int().min(1).max(20),
  pattern: structurePatternSchema,
  skipFloors: z.array(z.number().int()).optional(),
  excludeFlats: z.array(z.string()).optional(),
})

export const structurePreviewSchema = z.object({
  totalCount: z.number().int(),
  newCount: z.number().int(),
  existingCount: z.number().int(),
  sampleFlats: z.array(z.object({ wing: z.string(), flatNumber: z.string() })),
})

export const structureCommitResultSchema = z.object({
  createdCount: z.number().int(),
  skippedCount: z.number().int(),
})

export const readinessSchema = z.object({
  totalFlats: z.number().int(),
  activatedFlats: z.number().int(),
  pendingRequests: z.number().int(),
  activeGuards: z.number().int(),
  dailyHelpCount: z.number().int(),
  societyQrPayload: z.string(),
  societyName: z.string(),
  societyCode: z.string(),
})

const rowErrorRawSchema = z.object({
  row: z.number().int(),
  message: z.string().optional(),
  field: z.string().optional(),
  reason: z.string().optional(),
})

export const importRowErrorSchema = rowErrorRawSchema.transform((row) => ({
  row: row.row,
  field: row.field ?? '—',
  reason: row.reason ?? row.message ?? '',
}))

export const importPreviewSchema = z.object({
  validCount: z.number().int(),
  errorCount: z.number().int(),
  warnings: z.array(z.string()),
  rowErrors: z.array(importRowErrorSchema),
})

export const residentSlipSchema = z.object({
  wing: z.string(),
  flatNumber: z.string(),
  targetName: z.string(),
  rawCode: z.string(),
  activateQrPayload: z.string(),
})

export const residentsCommitResultSchema = z.object({
  createdInvitesCount: z.number().int(),
  slips: z.array(residentSlipSchema),
})

export const dailyHelpSlipSchema = z.object({
  fullName: z.string(),
  pinCode: z.string(),
  qrPayload: z.string(),
})

export const dailyHelpCommitResultSchema = z.object({
  createdCount: z.number().int(),
  slips: z.array(dailyHelpSlipSchema),
})

export const vehiclesCommitResultSchema = z.object({
  createdCount: z.number().int(),
  skippedCount: z.number().int(),
})

export const registrationResidentTypeSchema = z.enum([
  'OWNER',
  'TENANT',
  'FAMILY_MEMBER',
])

export const registrationRequestStatusSchema = z.enum([
  'PENDING',
  'APPROVED',
  'REJECTED',
])

export const registrationRequestSchema = z.object({
  id: z.string().uuid(),
  flatId: z.string().uuid(),
  wing: z.string(),
  flatNumber: z.string(),
  displayName: z.string(),
  phone: z.string().nullable(),
  email: z.string().nullable(),
  residentType: registrationResidentTypeSchema,
  status: registrationRequestStatusSchema,
  rejectionReason: z.string().nullable(),
  reviewedAt: z.string().nullable(),
  createdAt: z.string(),
})

export const reviewDecisionSchema = z.enum(['APPROVE', 'REJECT'])

export const reviewRequestSchema = z.object({
  decision: reviewDecisionSchema,
  rejectionReason: z.string().max(300).optional(),
})

export const bulkApproveSchema = z.object({
  requestIds: z.array(z.string().uuid()).min(1).max(200),
})

export const bulkApproveResultSchema = z.object({
  approvedCount: z.number().int(),
})

export const createGuardSchema = z.object({
  displayName: z.string().min(1).max(120),
  phone: z.string().max(20).optional(),
  email: z.string().email().optional(),
  pin: z.string().regex(/^\d{6}$/),
})

export const createGuardResultSchema = z.object({
  id: z.string().uuid(),
  displayName: z.string(),
})

export const guardProvisionQrSchema = z.object({
  guardQrPayload: z.string(),
  expiresAt: z.string(),
})

export type SocietyInfo = z.infer<typeof societyInfoSchema>
export type BootstrapSocietyPayload = z.infer<typeof bootstrapSocietySchema>
export type StructurePlanPayload = z.infer<typeof structurePlanSchema>
export type StructurePreview = z.infer<typeof structurePreviewSchema>
export type Readiness = z.infer<typeof readinessSchema>
export type ImportPreview = z.infer<typeof importPreviewSchema>
export type ImportRowError = z.infer<typeof importRowErrorSchema>
export type RegistrationRequest = z.infer<typeof registrationRequestSchema>
export type ReviewRequestPayload = z.infer<typeof reviewRequestSchema>
export type ResidentSlip = z.infer<typeof residentSlipSchema>
export type DailyHelpSlip = z.infer<typeof dailyHelpSlipSchema>
export type CreatedGuard = z.infer<typeof createGuardResultSchema>
export type CreateGuardPayload = z.infer<typeof createGuardSchema>
export type GuardProvisionQr = z.infer<typeof guardProvisionQrSchema>
export type RegistrationRequestStatus = z.infer<
  typeof registrationRequestStatusSchema
>
export type BulkApprovePayload = z.infer<typeof bulkApproveSchema>
