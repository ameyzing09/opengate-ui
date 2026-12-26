import { describe, expect, it, vi } from 'vitest'
import type { IHttpClient } from '@src/core/interfaces/IHttpClient'
import { GuestPassService } from '@src/core/gate/GuestPassService'

describe('GuestPassService', () => {
  it('lists passes from API', async () => {
    const http: IHttpClient = {
      request: vi.fn().mockResolvedValue({
        status: 200,
        data: {
          data: [
            {
              id: 'p1',
              guestName: 'A',
              status: 'ACTIVE',
              validFrom: '2026-01-01T00:00:00.000Z',
              validUntil: '2026-01-01T06:00:00.000Z',
              createdAt: '2026-01-01T00:00:00.000Z',
              otpCode: '123456',
            },
          ],
          version: '0.2.0',
        },
      }),
    }
    const svc = new GuestPassService(http)
    const items = await svc.list()
    expect(items).toHaveLength(1)
    expect(items[0]?.otpCode).toBe('123456')
  })
})
