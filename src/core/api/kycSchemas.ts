import { z } from 'zod'

export const kycVerificationStatusSchema = z.enum([
  'PENDING',
  'VERIFIED',
  'REJECTED',
])

export const kycDocTypeSchema = z.enum([
  'RENT_AGREEMENT',
  'POLICE_VERIFICATION',
  'OWNER_ID_PROOF',
  'TENANT_ID_PROOF',
  'OTHER',
])

export const leaseAlertSeveritySchema = z.enum(['EXPIRED', 'EXPIRING_SOON'])

export const tenantLeaseSchema = z.object({
  id: z.string(),
  flatId: z.string(),
  wing: z.string(),
  flatNumber: z.string(),
  tenantFullName: z.string(),
  tenantPhone: z.string(),
  tenantEmail: z.string().nullable(),
  leaseStartDate: z.string(),
  leaseEndDate: z.string(),
  verificationStatus: kycVerificationStatusSchema,
  rejectionReason: z.string().nullable(),
  isActive: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
})

export const leaseAlertSchema = z.object({
  id: z.string(),
  flatId: z.string(),
  wing: z.string(),
  flatNumber: z.string(),
  tenantFullName: z.string(),
  leaseEndDate: z.string(),
  daysRemaining: z.number(),
  alertSeverity: leaseAlertSeveritySchema,
  verificationStatus: kycVerificationStatusSchema,
})

export const kycDocumentSchema = z.object({
  id: z.string(),
  flatId: z.string(),
  tenantLeaseId: z.string().nullable(),
  docType: kycDocTypeSchema,
  fileName: z.string(),
  mimeType: z.string(),
  sizeBytes: z.number(),
  verificationStatus: kycVerificationStatusSchema,
  reviewNote: z.string().nullable(),
  reviewedAt: z.string().nullable(),
  createdAt: z.string(),
})

export type KycVerificationStatus = z.infer<typeof kycVerificationStatusSchema>
export type KycDocType = z.infer<typeof kycDocTypeSchema>
export type LeaseAlertSeverity = z.infer<typeof leaseAlertSeveritySchema>
export type TenantLease = z.infer<typeof tenantLeaseSchema>
export type LeaseAlert = z.infer<typeof leaseAlertSchema>
export type KycDocument = z.infer<typeof kycDocumentSchema>
