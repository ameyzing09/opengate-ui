import { describe, expect, it, vi } from 'vitest'
import type { IHttpClient } from '@src/core/interfaces/IHttpClient'
import { HelpdeskService } from '@src/core/helpdesk/HelpdeskService'

const ticket = {
  id: 't1',
  ticketNumber: 'HD-001',
  flatId: 'f1',
  wing: 'B',
  flatNumber: '304',
  category: 'PLUMBING' as const,
  priority: 'MEDIUM' as const,
  status: 'OPEN' as const,
  title: 'Leak',
  description: 'Kitchen',
  hasIssuePhoto: false,
  hasResolutionPhoto: false,
  assignedToName: null,
  resolutionNote: null,
  resolvedAt: null,
  rating: null,
  ratingComment: null,
  ratedAt: null,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
}

describe('HelpdeskService', () => {
  it('lists tickets with wrapped data envelope', async () => {
    const http: IHttpClient = {
      request: vi.fn().mockResolvedValue({
        status: 200,
        data: { data: [ticket] },
      }),
    }
    const svc = new HelpdeskService(http)
    const rows = await svc.list({ status: 'OPEN' })
    expect(rows).toHaveLength(1)
    expect(http.request).toHaveBeenCalledWith({
      path: '/api/v1/helpdesk/tickets?status=OPEN',
      method: 'GET',
    })
  })

  it('uploads photo and returns token', async () => {
    const http: IHttpClient = {
      request: vi.fn().mockResolvedValue({
        status: 201,
        data: { photoToken: 'helpdesk-photos/abc.jpg' },
      }),
    }
    const svc = new HelpdeskService(http)
    const token = await svc.uploadPhoto(new Blob(['x'], { type: 'image/jpeg' }))
    expect(token).toBe('helpdesk-photos/abc.jpg')
  })
})
