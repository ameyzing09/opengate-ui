import {
  helpdeskPhotoUploadSchema,
  helpdeskTicketSchema,
  type HelpdeskPhotoKind,
  type HelpdeskTicket,
} from '@src/core/api/helpdeskSchemas'
import { PhotoCompressionService } from '@src/core/gate/PhotoCompressionService'
import { wrappedListSchema } from '@src/core/http/wrappedListSchema'
import type { IHttpClient } from '@src/core/interfaces/IHttpClient'
import type { components } from '@src/generated/api-types'

const ticketListSchema = wrappedListSchema(helpdeskTicketSchema)

type CreateHelpdeskTicketDto = components['schemas']['CreateHelpdeskTicketDto']
type AssignHelpdeskTicketDto = components['schemas']['AssignHelpdeskTicketDto']
type UpdateHelpdeskStatusDto = components['schemas']['UpdateHelpdeskStatusDto']
type RateHelpdeskTicketDto = components['schemas']['RateHelpdeskTicketDto']

export type HelpdeskListQuery = {
  status?: HelpdeskTicket['status']
  category?: HelpdeskTicket['category']
}

export type TicketPhotoUrl = { url: string; revoke: () => void }

export class HelpdeskService {
  private readonly compressor = new PhotoCompressionService()
  private readonly photoUrlByKey = new Map<string, string>()

  constructor(private readonly http: IHttpClient) {}

  async list(query?: HelpdeskListQuery): Promise<HelpdeskTicket[]> {
    const params = new URLSearchParams()
    if (query?.status) params.set('status', query.status)
    if (query?.category) params.set('category', query.category)
    const qs = params.toString()
    const { data } = await this.http.request<unknown>({
      path: `/api/v1/helpdesk/tickets${qs ? `?${qs}` : ''}`,
      method: 'GET',
    })
    return ticketListSchema.parse(data).data
  }

  async create(dto: CreateHelpdeskTicketDto): Promise<HelpdeskTicket> {
    const { data } = await this.http.request<unknown>({
      path: '/api/v1/helpdesk/tickets',
      method: 'POST',
      body: dto,
    })
    return helpdeskTicketSchema.parse(data)
  }

  async uploadPhoto(blob: Blob): Promise<string> {
    const formData = new FormData()
    formData.append('file', blob, 'helpdesk.jpg')
    const { data } = await this.http.request<unknown>({
      path: '/api/v1/helpdesk/photos',
      method: 'POST',
      formData,
    })
    return helpdeskPhotoUploadSchema.parse(data).photoToken
  }

  async uploadIssuePhoto(file: File): Promise<string> {
    const blob = await this.compressor.compressToJpeg(file)
    return this.uploadPhoto(blob)
  }

  async getTicketPhotoUrl(
    ticketId: string,
    kind: HelpdeskPhotoKind,
  ): Promise<TicketPhotoUrl> {
    const cacheKey = `${ticketId}:${kind}`
    const cached = this.photoUrlByKey.get(cacheKey)
    if (cached) {
      return { url: cached, revoke: () => this.revokePhoto(cacheKey) }
    }
    const { data: blob } = await this.http.request<Blob>({
      path: `/api/v1/helpdesk/tickets/${ticketId}/photos/${kind}`,
      method: 'GET',
      responseType: 'blob',
    })
    const url = URL.createObjectURL(blob)
    this.photoUrlByKey.set(cacheKey, url)
    return { url, revoke: () => this.revokePhoto(cacheKey) }
  }

  revokePhoto(cacheKey: string): void {
    const url = this.photoUrlByKey.get(cacheKey)
    if (url) {
      URL.revokeObjectURL(url)
      this.photoUrlByKey.delete(cacheKey)
    }
  }

  async assign(
    id: string,
    dto: AssignHelpdeskTicketDto,
  ): Promise<HelpdeskTicket> {
    const { data } = await this.http.request<unknown>({
      path: `/api/v1/helpdesk/tickets/${id}/assign`,
      method: 'PATCH',
      body: dto,
    })
    return helpdeskTicketSchema.parse(data)
  }

  async updateStatus(
    id: string,
    dto: UpdateHelpdeskStatusDto,
  ): Promise<HelpdeskTicket> {
    const { data } = await this.http.request<unknown>({
      path: `/api/v1/helpdesk/tickets/${id}/status`,
      method: 'PATCH',
      body: dto,
    })
    return helpdeskTicketSchema.parse(data)
  }

  async cancel(id: string): Promise<HelpdeskTicket> {
    const { data } = await this.http.request<unknown>({
      path: `/api/v1/helpdesk/tickets/${id}/cancel`,
      method: 'PATCH',
    })
    return helpdeskTicketSchema.parse(data)
  }

  async rate(id: string, dto: RateHelpdeskTicketDto): Promise<HelpdeskTicket> {
    const { data } = await this.http.request<unknown>({
      path: `/api/v1/helpdesk/tickets/${id}/rating`,
      method: 'POST',
      body: dto,
    })
    return helpdeskTicketSchema.parse(data)
  }
}
