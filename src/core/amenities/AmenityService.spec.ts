import { describe, expect, it, vi } from 'vitest'
import { ApiError } from '@src/core/http/ApiClient'
import type { IHttpClient } from '@src/core/interfaces/IHttpClient'
import { AmenityService } from '@src/core/amenities/AmenityService'

describe('AmenityService', () => {
  it('loads amenities from wrapped list', async () => {
    const http: IHttpClient = {
      request: vi.fn().mockResolvedValue({
        status: 200,
        data: {
          data: [
            {
              id: 'a1',
              name: 'Clubhouse',
              description: null,
              location: null,
              openMinute: 360,
              closeMinute: 1320,
              slotDurationMinutes: 60,
              maxBookingHours: 4,
              maxAdvanceDays: 30,
              isActive: true,
              createdAt: '2026-01-01T00:00:00.000Z',
              updatedAt: '2026-01-01T00:00:00.000Z',
            },
          ],
        },
      }),
    }
    const svc = new AmenityService(http)
    const rows = await svc.list()
    expect(rows[0]?.name).toBe('Clubhouse')
  })

  it('surfaces 409 from book API', async () => {
    const conflict = new ApiError(409, 'Slot taken')
    const http: IHttpClient = {
      request: vi.fn().mockRejectedValue(conflict),
    }
    const svc = new AmenityService(http)
    await expect(
      svc.book('a1', {
        startsAt: '2026-12-28T04:30:00.000Z',
        endsAt: '2026-12-28T05:30:00.000Z',
      }),
    ).rejects.toBe(conflict)
  })
})
