import {
  guestPassListResponseSchema,
  guestPassSchema,
  type GuestPass,
} from '@src/core/api/communitySchemas'
import type { IHttpClient } from '@src/core/interfaces/IHttpClient'
import type { components } from '@src/generated/api-types'

type CreateGuestPassDto = components['schemas']['CreateGuestPassDto']

export class GuestPassService {
  constructor(private readonly http: IHttpClient) {}

  async list(): Promise<GuestPass[]> {
    const { data } = await this.http.request<unknown>({
      path: '/api/v1/gate/passes',
      method: 'GET',
    })
    return guestPassListResponseSchema.parse(data).data
  }

  async create(dto: CreateGuestPassDto): Promise<GuestPass> {
    const { data } = await this.http.request<unknown>({
      path: '/api/v1/gate/passes',
      method: 'POST',
      body: dto,
    })
    return guestPassSchema.parse(data)
  }

  async revoke(passId: string): Promise<GuestPass> {
    const { data } = await this.http.request<unknown>({
      path: `/api/v1/gate/passes/${passId}`,
      method: 'DELETE',
    })
    return guestPassSchema.parse(data)
  }
}
