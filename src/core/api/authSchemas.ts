import { z } from 'zod'

export const loginResponseSchema = z.object({
  accessToken: z.string(),
  expiresIn: z.number(),
})

export const meResponseSchema = z.object({
  id: z.string(),
  displayName: z.string(),
  role: z.enum(['CHAIRMAN', 'SECRETARY', 'TREASURER', 'GUARD', 'RESIDENT']),
  flatId: z.string().nullable(),
  flatLabel: z.string().nullable().optional(),
  preferredLocale: z.string(),
})

export type LoginResponse = z.infer<typeof loginResponseSchema>
export type MeResponse = z.infer<typeof meResponseSchema>
