import { z } from 'zod'

export const vendorServiceCategorySchema = z.enum([
  'LIFT',
  'GENERATOR',
  'CCTV',
  'WATER_TANK',
  'SECURITY',
  'HOUSEKEEPING',
  'PLUMBING',
  'ELECTRICAL',
  'OTHER',
])

export const vendorServiceFrequencySchema = z.enum([
  'MONTHLY',
  'QUARTERLY',
  'HALF_YEARLY',
  'YEARLY',
])

export const amcAlertSeveritySchema = z.enum(['EXPIRED', 'EXPIRING_SOON'])

export const vendorSchema = z.object({
  id: z.string(),
  name: z.string(),
  serviceCategory: vendorServiceCategorySchema,
  contactPerson: z.string(),
  phone: z.string(),
  email: z.string().nullable(),
  gstNumber: z.string().nullable(),
  isActive: z.boolean(),
  activeContractCount: z.number(),
  createdAt: z.string(),
  updatedAt: z.string(),
})

export const vendorAmcContractSchema = z.object({
  id: z.string(),
  vendorId: z.string(),
  contractTitle: z.string(),
  startDate: z.string(),
  endDate: z.string(),
  annualCostPaise: z.number(),
  serviceFrequency: z.string(),
  notes: z.string().nullable(),
  isActive: z.boolean(),
  createdAt: z.string(),
})

export const amcAlertSchema = z.object({
  id: z.string(),
  vendorId: z.string(),
  vendorName: z.string(),
  contractTitle: z.string(),
  endDate: z.string(),
  daysRemaining: z.number(),
  alertSeverity: amcAlertSeveritySchema,
})

export const vendorServiceLogSchema = z.object({
  id: z.string(),
  vendorId: z.string(),
  contractId: z.string().nullable(),
  servicedAt: z.string(),
  summary: z.string(),
  createdAt: z.string(),
})

export type VendorServiceCategory = z.infer<typeof vendorServiceCategorySchema>
export type VendorServiceFrequency = z.infer<
  typeof vendorServiceFrequencySchema
>
export type Vendor = z.infer<typeof vendorSchema>
export type VendorAmcContract = z.infer<typeof vendorAmcContractSchema>
export type AmcAlert = z.infer<typeof amcAlertSchema>
export type AmcAlertSeverity = z.infer<typeof amcAlertSeveritySchema>
export type VendorServiceLog = z.infer<typeof vendorServiceLogSchema>
