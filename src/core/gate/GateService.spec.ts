import 'fake-indexeddb/auto'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { IHttpClient } from '@src/core/interfaces/IHttpClient'
import { IndexedDbOfflineQueue } from '@src/core/offline/IndexedDbOfflineQueue'
import { GateService } from '@src/core/gate/GateService'

describe('GateService', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('parses pending entries from wrapped API list response', async () => {
    const http: IHttpClient = {
      request: vi.fn().mockResolvedValue({
        status: 200,
        data: {
          data: [
            {
              id: 'e1',
              clientIdempotencyKey: 'k1',
              flatId: 'f1',
              entryType: 'DELIVERY',
              status: 'PENDING',
              isHighPriority: false,
              isOfflineCaptured: false,
              clientCapturedAt: '2026-01-01T00:00:00.000Z',
              createdAt: '2026-01-01T00:00:00.000Z',
              deliveryPartner: 'AMAZON',
            },
          ],
          version: '0.1.0',
        },
      }),
    }
    const gate = new GateService(
      http,
      new IndexedDbOfflineQueue('test-pending'),
    )
    const items = await gate.listPending()
    expect(items).toHaveLength(1)
    expect(items[0]?.deliveryPartner).toBe('AMAZON')
  })

  it('flushes queued entries via sync-batch', async () => {
    const http: IHttpClient = {
      request: vi.fn().mockResolvedValue({
        status: 200,
        data: {
          synced: [{ id: 'e1', clientIdempotencyKey: 'k-sync' }],
          alreadyExisted: [],
          failed: [],
        },
      }),
    }
    const queue = new IndexedDbOfflineQueue('test-sync-batch')
    const gate = new GateService(http, queue)
    await queue.enqueue({
      idempotencyKey: 'k-sync',
      path: '/api/v1/gate/entries',
      method: 'POST',
      body: {
        flatId: 'f1',
        entryType: 'VISITOR',
        clientIdempotencyKey: 'k-sync',
        isOfflineCaptured: true,
        clientCapturedAt: '2026-01-01T00:00:00.000Z',
      },
    })
    const result = await gate.flushOfflineQueue()
    expect(result.ok).toBe(true)
    expect(http.request).toHaveBeenCalledWith(
      expect.objectContaining({ path: '/api/v1/gate/entries/sync-batch' }),
    )
    expect(await queue.peek()).toHaveLength(0)
    const paths = vi.mocked(http.request).mock.calls.map((call) => call[0].path)
    expect(paths).toEqual(['/api/v1/gate/entries/sync-batch'])
  })

  it('exposes error state and keeps queue when sync-batch HTTP fails', async () => {
    const http: IHttpClient = {
      request: vi.fn().mockRejectedValue(new Error('sync-batch unavailable')),
    }
    const queue = new IndexedDbOfflineQueue('test-sync-batch-fail')
    const gate = new GateService(http, queue)
    let status: string | undefined
    queue.subscribe((snap) => {
      status = snap.status
    })
    await queue.enqueue({
      idempotencyKey: 'k-fail',
      path: '/api/v1/gate/entries',
      method: 'POST',
      body: {
        flatId: 'f1',
        entryType: 'VISITOR',
        clientIdempotencyKey: 'k-fail',
        isOfflineCaptured: true,
        clientCapturedAt: '2026-01-01T00:00:00.000Z',
      },
    })
    const result = await gate.flushOfflineQueue()
    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.message).toBeTruthy()
    }
    expect(await queue.peek()).toHaveLength(1)
    expect(status).toBe('error')
    expect(vi.mocked(http.request)).toHaveBeenCalledTimes(1)
    expect(vi.mocked(http.request).mock.calls[0]?.[0].path).toBe(
      '/api/v1/gate/entries/sync-batch',
    )
  })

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
  })
})
