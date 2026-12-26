import { describe, expect, it, vi } from 'vitest'
import type { IHttpClient } from '@src/core/interfaces/IHttpClient'
import { NoticesService } from '@src/core/notices/NoticesService'

describe('NoticesService', () => {
  it('parses paginated notices', async () => {
    const http: IHttpClient = {
      request: vi.fn().mockResolvedValue({
        status: 200,
        data: {
          items: [
            {
              id: 'n1',
              title: 'Water shutdown',
              body: 'Tomorrow 10–2',
              category: 'MAINTENANCE',
              isPinned: false,
              createdAt: '2026-01-01T00:00:00.000Z',
              hasRead: false,
            },
          ],
          page: 1,
          limit: 20,
          total: 1,
        },
      }),
    }
    const svc = new NoticesService(http)
    const page = await svc.list()
    expect(page.items).toHaveLength(1)
  })

  it('posts read receipt for a notice', async () => {
    const http: IHttpClient = {
      request: vi.fn().mockResolvedValue({
        status: 200,
        data: {
          noticeId: 'n1',
          hasRead: true,
          readAt: '2026-01-02T12:00:00.000Z',
        },
      }),
    }
    const svc = new NoticesService(http)
    const receipt = await svc.markRead('n1')
    expect(receipt.hasRead).toBe(true)
    expect(http.request).toHaveBeenCalledWith({
      path: '/api/v1/notices/n1/read',
      method: 'POST',
    })
  })
})
