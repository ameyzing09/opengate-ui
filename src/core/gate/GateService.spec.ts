import 'fake-indexeddb/auto'
import { describe, expect, it, vi } from 'vitest'
import type { IHttpClient } from '@src/core/interfaces/IHttpClient'
import { IndexedDbOfflineQueue } from '@src/core/offline/IndexedDbOfflineQueue'
import { GateService } from '@src/core/gate/GateService'

describe('GateService', () => {
  it('enqueues create entry when offline', async () => {
    vi.stubGlobal('navigator', { onLine: false })
    const http: IHttpClient = { request: vi.fn() }
    const queue = new IndexedDbOfflineQueue('test-gate-queue')
    const gate = new GateService(http, queue)
    const result = await gate.createEntry({
      flatId: 'f1',
      entryType: 'VISITOR',
      visitorName: 'A',
      clientCapturedAt: new Date().toISOString(),
      flatNumber: 'B-304',
    })
    expect(result.mode).toBe('queued')
    expect(http.request).not.toHaveBeenCalled()
    vi.unstubAllGlobals()
  })
})
