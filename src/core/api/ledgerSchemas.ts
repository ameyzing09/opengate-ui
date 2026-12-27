import { z } from 'zod'

export const maintenanceBillStatusSchema = z.enum([
  'PENDING',
  'PARTIAL',
  'PAID',
  'OVERDUE',
])

export const societyExpenseCategorySchema = z.enum([
  'MAINTENANCE',
  'UTILITIES',
  'STAFF_SALARY',
  'VENDOR_AMC',
  'REPAIRS',
  'ADMIN',
  'OTHER',
])

export const expensePaymentModeSchema = z.enum([
  'BANK_TRANSFER',
  'UPI',
  'CHEQUE',
  'CASH',
])

export const maintenanceBillSchema = z.object({
  id: z.string(),
  flatId: z.string(),
  wing: z.string(),
  flatNumber: z.string(),
  billingPeriod: z.string(),
  amountPaise: z.number(),
  paidPaise: z.number(),
  dueDate: z.string(),
  status: maintenanceBillStatusSchema,
  paymentRef: z.string().nullable(),
  paidAt: z.string().nullable(),
  notes: z.string().nullable(),
  createdAt: z.string(),
})

export const societyExpenseSchema = z.object({
  id: z.string(),
  title: z.string(),
  category: societyExpenseCategorySchema,
  vendorName: z.string(),
  amountPaise: z.number(),
  expenseDate: z.string(),
  paymentMode: expensePaymentModeSchema,
  referenceNumber: z.string().nullable(),
  hasReceipt: z.boolean(),
  createdAt: z.string(),
})

export const nocSchema = z.object({
  id: z.string(),
  nocNumber: z.string(),
  flatId: z.string(),
  wing: z.string(),
  flatNumber: z.string(),
  purpose: z.string(),
  issuedAt: z.string(),
})

export const defaulterSchema = z.object({
  flatId: z.string(),
  wing: z.string(),
  flatNumber: z.string(),
  unpaidBillsCount: z.number(),
  totalDuePaise: z.number(),
  oldestDueDate: z.string(),
})

export const myFlatLedgerSchema = z.object({
  totalBilledPaise: z.number(),
  totalPaidPaise: z.number(),
  outstandingPaise: z.number(),
  bills: z.array(maintenanceBillSchema),
  nocs: z.array(nocSchema),
})

export const ledgerSummarySchema = z.object({
  totalCollectedPaise: z.number(),
  totalExpensesPaise: z.number(),
  netBalancePaise: z.number(),
})

export const generateBillsResultSchema = z.object({
  createdCount: z.number(),
  skippedCount: z.number(),
})

export type MaintenanceBill = z.infer<typeof maintenanceBillSchema>
export type MaintenanceBillStatus = z.infer<typeof maintenanceBillStatusSchema>
export type SocietyExpense = z.infer<typeof societyExpenseSchema>
export type SocietyExpenseCategory = z.infer<
  typeof societyExpenseCategorySchema
>
export type ExpensePaymentMode = z.infer<typeof expensePaymentModeSchema>
export type NocCertificate = z.infer<typeof nocSchema>
export type DefaulterRow = z.infer<typeof defaulterSchema>
export type MyFlatLedger = z.infer<typeof myFlatLedgerSchema>
export type LedgerSummary = z.infer<typeof ledgerSummarySchema>
