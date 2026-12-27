import {
  flatDirectoryDetailSchema,
  flatDirectoryListItemSchema,
  flatEmergencyContactSchema,
  flatMemberSchema,
  flatPetSchema,
  type FlatDirectoryDetail,
  type FlatDirectoryListItem,
  type FlatEmergencyContact,
  type FlatMember,
  type FlatPet,
} from '@src/core/api/directorySchemas'
import { wrappedListSchema } from '@src/core/http/wrappedListSchema'
import type { IHttpClient } from '@src/core/interfaces/IHttpClient'
import type { components } from '@src/generated/api-types'

const flatListSchema = wrappedListSchema(flatDirectoryListItemSchema)

type CreateFlatMemberDto = components['schemas']['CreateFlatMemberDto']
type CreateFlatPetDto = components['schemas']['CreateFlatPetDto']
type CreateEmergencyContactDto =
  components['schemas']['CreateEmergencyContactDto']

export type DirectoryListQuery = {
  wing?: string
  occupancyStatus?: FlatDirectoryListItem['occupancyStatus']
  q?: string
}

export class DirectoryService {
  constructor(private readonly http: IHttpClient) {}

  async myFlat(): Promise<FlatDirectoryDetail> {
    const { data } = await this.http.request<unknown>({
      path: '/api/v1/directory/my-flat',
      method: 'GET',
    })
    return flatDirectoryDetailSchema.parse(data)
  }

  async listFlats(
    query?: DirectoryListQuery,
  ): Promise<FlatDirectoryListItem[]> {
    const params = new URLSearchParams()
    if (query?.wing) params.set('wing', query.wing)
    if (query?.occupancyStatus) {
      params.set('occupancyStatus', query.occupancyStatus)
    }
    if (query?.q) params.set('q', query.q.trim())
    const qs = params.toString()
    const { data } = await this.http.request<unknown>({
      path: `/api/v1/directory/flats${qs ? `?${qs}` : ''}`,
      method: 'GET',
    })
    return flatListSchema.parse(data).data
  }

  async getFlat(flatId: string): Promise<FlatDirectoryDetail> {
    const { data } = await this.http.request<unknown>({
      path: `/api/v1/directory/flats/${flatId}`,
      method: 'GET',
    })
    return flatDirectoryDetailSchema.parse(data)
  }

  async addMember(
    flatId: string,
    dto: CreateFlatMemberDto,
  ): Promise<FlatMember> {
    const { data } = await this.http.request<unknown>({
      path: `/api/v1/directory/flats/${flatId}/members`,
      method: 'POST',
      body: dto,
    })
    return flatMemberSchema.parse(data)
  }

  async removeMember(flatId: string, memberId: string): Promise<void> {
    await this.http.request<unknown>({
      path: `/api/v1/directory/flats/${flatId}/members/${memberId}`,
      method: 'DELETE',
    })
  }

  async addPet(flatId: string, dto: CreateFlatPetDto): Promise<FlatPet> {
    const { data } = await this.http.request<unknown>({
      path: `/api/v1/directory/flats/${flatId}/pets`,
      method: 'POST',
      body: dto,
    })
    return flatPetSchema.parse(data)
  }

  async removePet(flatId: string, petId: string): Promise<void> {
    await this.http.request<unknown>({
      path: `/api/v1/directory/flats/${flatId}/pets/${petId}`,
      method: 'DELETE',
    })
  }

  async addEmergencyContact(
    flatId: string,
    dto: CreateEmergencyContactDto,
  ): Promise<FlatEmergencyContact> {
    const { data } = await this.http.request<unknown>({
      path: `/api/v1/directory/flats/${flatId}/emergency-contacts`,
      method: 'POST',
      body: dto,
    })
    return flatEmergencyContactSchema.parse(data)
  }

  async removeEmergencyContact(
    flatId: string,
    contactId: string,
  ): Promise<void> {
    await this.http.request<unknown>({
      path: `/api/v1/directory/flats/${flatId}/emergency-contacts/${contactId}`,
      method: 'DELETE',
    })
  }
}
