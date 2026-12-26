import { z } from 'zod'

const dailyHelpRoleSchema = z.enum([
  'MAID',
  'COOK',
  'DRIVER',
  'NANNY',
  'GARDENER',
  'OTHER',
])

const attendanceDirectionSchema = z.enum(['IN', 'OUT'])

export const linkedFlatSchema = z.object({
  flatId: z.string(),
  wing: z.string(),
  flatNumber: z.string(),
})

export const dailyHelpStaffSchema = z.object({
  id: z.string(),
  fullName: z.string(),
  role: dailyHelpRoleSchema,
  isActive: z.boolean(),
  currentStatus: attendanceDirectionSchema,
  linkedFlats: z.array(linkedFlatSchema),
  todayLogs: z
    .array(
      z.object({
        direction: attendanceDirectionSchema,
        recordedAt: z.string(),
      }),
    )
    .optional(),
  phone: z.string().optional(),
  pinCode: z.string().optional(),
  qrPayload: z.string().optional(),
  createdAt: z.string().optional(),
})

export const dailyHelpListSchema = z.array(dailyHelpStaffSchema)

export const attendanceRecordSchema = z.object({
  id: z.string(),
  staffId: z.string(),
  fullName: z.string(),
  direction: attendanceDirectionSchema,
  recordedAt: z.string(),
})

export const attendanceListSchema = z.array(attendanceRecordSchema)

export type DailyHelpStaff = z.infer<typeof dailyHelpStaffSchema>
export type AttendanceRecord = z.infer<typeof attendanceRecordSchema>
export type AttendanceDirection = z.infer<typeof attendanceDirectionSchema>
