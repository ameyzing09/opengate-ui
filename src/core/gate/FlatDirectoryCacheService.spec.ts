import 'fake-indexeddb/auto'
import { describe, expect, it, vi } from 'vitest'
import type { IHttpClient } from '@src/core/interfaces/IHttpClient'
import { FlatDirectoryCacheService } from '@src/core/gate/FlatDirectoryCacheService'

describe('FlatDirectoryCacheService', () => {
  it('caches flats for offline search', async () => {
    const http: IHttpClient = {
      request: vi.fn().mockResolvedValue({
        status: 200,
        data: {
          updatedAt: '2025-01-01T00:00:00.000Z',
          items: [
            {
              flatId: 'f1',
              wing: 'B',
              flatNumber: '304',
              occupancyStatus: 'OCCUPIED',
            },
          ],
        },
      }),
    }
    const service = new FlatDirectoryCacheService(http)
    await service.syncFromNetwork()
    const found = await service.searchFlats('304')
    expect(found).toHaveLength(1)
    expect(found[0]?.flatNumber).toBe('304')
  })
})
