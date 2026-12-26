import { describe, expect, it, vi } from 'vitest'
import type { IHttpClient } from '@src/core/interfaces/IHttpClient'
import { PollsService } from '@src/core/polls/PollsService'

describe('PollsService', () => {
  it('creates a poll', async () => {
    const http: IHttpClient = {
      request: vi.fn().mockResolvedValue({
        status: 201,
        data: {
          id: 'p1',
          question: 'Pool open?',
          closesAt: '2026-12-31T00:00:00.000Z',
          createdAt: '2026-01-01T00:00:00.000Z',
          isClosed: false,
          totalVotes: 0,
          myFlatVotedOptionId: null,
          options: [],
        },
      }),
    }
    const svc = new PollsService(http)
    const poll = await svc.create({
      question: 'Pool open?',
      options: ['Yes', 'No'],
      closesAt: '2026-12-31T00:00:00.000Z',
    })
    expect(poll.id).toBe('p1')
  })
})
