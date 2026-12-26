import {
  noticeReadSchema,
  noticeSchema,
  paginatedSchema,
  type Notice,
} from '@src/core/api/communitySchemas'
import type { IHttpClient } from '@src/core/interfaces/IHttpClient'
import type { components } from '@src/generated/api-types'

type CreateNoticeDto = components['schemas']['CreateNoticeDto']

const noticePageSchema = paginatedSchema(noticeSchema)

export class NoticesService {
  constructor(private readonly http: IHttpClient) {}

  async list(
    page = 1,
    limit = 20,
  ): Promise<{
    items: Notice[]
    page: number
    limit: number
    total: number
  }> {
    const qs = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    })
    const { data } = await this.http.request<unknown>({
      path: `/api/v1/notices?${qs}`,
      method: 'GET',
    })
    return noticePageSchema.parse(data)
  }

  async create(dto: CreateNoticeDto): Promise<Notice> {
    const { data } = await this.http.request<unknown>({
      path: '/api/v1/notices',
      method: 'POST',
      body: dto,
    })
    return noticeSchema.parse(data)
  }

  async markRead(noticeId: string) {
    const { data } = await this.http.request<unknown>({
      path: `/api/v1/notices/${noticeId}/read`,
      method: 'POST',
    })
    return noticeReadSchema.parse(data)
  }
}
