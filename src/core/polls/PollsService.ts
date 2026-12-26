import {
  paginatedSchema,
  pollSchema,
  type Poll,
} from '@src/core/api/communitySchemas'
import type { IHttpClient } from '@src/core/interfaces/IHttpClient'
import type { components } from '@src/generated/api-types'

type CreatePollDto = components['schemas']['CreatePollDto']
type CastVoteDto = components['schemas']['CastVoteDto']

const pollPageSchema = paginatedSchema(pollSchema)

export class PollsService {
  constructor(private readonly http: IHttpClient) {}

  async list(page = 1, limit = 20) {
    const qs = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    })
    const { data } = await this.http.request<unknown>({
      path: `/api/v1/polls?${qs}`,
      method: 'GET',
    })
    return pollPageSchema.parse(data)
  }

  async create(dto: CreatePollDto): Promise<Poll> {
    const { data } = await this.http.request<unknown>({
      path: '/api/v1/polls',
      method: 'POST',
      body: dto,
    })
    return pollSchema.parse(data)
  }

  async vote(pollId: string, body: CastVoteDto): Promise<Poll> {
    const { data } = await this.http.request<unknown>({
      path: `/api/v1/polls/${pollId}/vote`,
      method: 'POST',
      body,
    })
    return pollSchema.parse(data)
  }
}
