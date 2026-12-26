import { describe, expect, it, vi } from 'vitest'
import type { IHttpClient } from '@src/core/interfaces/IHttpClient'
import { AuditLogService } from '@src/core/audit/AuditLogService'

describe('AuditLogService', () => {
  it('lists audit logs with filters', async () => {
    const http: IHttpClient = {
      request: vi.fn().mockResolvedValue({
        status: 200,
        data: {
          items: [
            {
              id: 'a1',
              actorId: 'u1',
              actorRole: 'CHAIRMAN',
              action: 'NOTICE_CREATED',
              resource: 'notice:n1',
              metadata: null,
              createdAt: '2026-01-01T00:00:00.000Z',
            },
          ],
          page: 1,
          limit: 15,
          total: 1,
        },
      }),
    }
    const svc = new AuditLogService(http)
    const page = await svc.list({ action: 'NOTICE_CREATED' })
    expect(page.items[0]?.action).toBe('NOTICE_CREATED')
  })
})
