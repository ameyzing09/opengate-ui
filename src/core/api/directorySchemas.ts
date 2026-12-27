import { z } from 'zod'

export const occupancyStatusSchema = z.enum(['OCCUPIED', 'VACANT'])
export const memberRelationSchema = z.enum([
  'OWNER',
  'CO_OWNER',
  'SPOUSE',
  'CHILD',
  'PARENT',
  'TENANT',
  'OTHER',
])
export const petSpeciesSchema = z.enum(['DOG', 'CAT', 'BIRD', 'OTHER'])

export const flatMemberSchema = z.object({
  id: z.string(),
  fullName: z.string(),
  relation: memberRelationSchema,
  phone: z.string().nullable(),
  isPrimaryContact: z.boolean(),
  isEmergencyContact: z.boolean(),
})

export const flatPetSchema = z.object({
  id: z.string(),
  name: z.string(),
  species: petSpeciesSchema,
  breed: z.string().nullable(),
  vaccinationValidUntil: z.string().nullable(),
})

export const flatEmergencyContactSchema = z.object({
  id: z.string(),
  contactName: z.string(),
  relation: z.string(),
  phone: z.string(),
})

export const flatDirectoryDetailSchema = z.object({
  id: z.string(),
  wing: z.string(),
  flatNumber: z.string(),
  occupancyStatus: occupancyStatusSchema,
  members: z.array(flatMemberSchema),
  pets: z.array(flatPetSchema),
  emergencyContacts: z.array(flatEmergencyContactSchema),
})

export const flatDirectoryListItemSchema = z.object({
  id: z.string(),
  wing: z.string(),
  flatNumber: z.string(),
  occupancyStatus: occupancyStatusSchema,
  memberCount: z.number(),
  petCount: z.number(),
  activeTenantCount: z.number(),
})

export type FlatMember = z.infer<typeof flatMemberSchema>
export type FlatPet = z.infer<typeof flatPetSchema>
export type FlatEmergencyContact = z.infer<typeof flatEmergencyContactSchema>
export type FlatDirectoryDetail = z.infer<typeof flatDirectoryDetailSchema>
export type FlatDirectoryListItem = z.infer<typeof flatDirectoryListItemSchema>
export type MemberRelation = z.infer<typeof memberRelationSchema>
export type PetSpecies = z.infer<typeof petSpeciesSchema>
export type OccupancyStatus = z.infer<typeof occupancyStatusSchema>
