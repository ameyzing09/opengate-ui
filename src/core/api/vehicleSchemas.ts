import { z } from 'zod'

const vehicleTypeSchema = z.enum(['TWO_WHEELER', 'FOUR_WHEELER', 'EV', 'OTHER'])

export const vehicleSchema = z.object({
  id: z.string(),
  displayPlate: z.string(),
  vehicleType: vehicleTypeSchema,
  makeModel: z.string().nullable(),
  stickerNumber: z.string().nullable(),
  wing: z.string().optional(),
  flatNumber: z.string().optional(),
  flatId: z.string().optional(),
  plateNumber: z.string().optional(),
  isActive: z.boolean().optional(),
  createdAt: z.string().optional(),
})

export const vehicleListSchema = z.array(vehicleSchema)

export const photoUploadResponseSchema = z.object({
  photoObjectKey: z.string(),
})

export type Vehicle = z.infer<typeof vehicleSchema>
export type VehicleType = z.infer<typeof vehicleTypeSchema>
