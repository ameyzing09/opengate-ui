import 'fake-indexeddb/auto'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { FlatRow } from '@src/core/gate/FlatsDirectoryDb'
import type { IHttpClient } from '@src/core/interfaces/IHttpClient'
import { IndexedDbOfflineQueue } from '@src/core/offline/IndexedDbOfflineQueue'
import { GateService } from '@src/core/gate/GateService'
import { submitQuickEntry } from '@src/features/gate/components/quickEntrySubmit'

const flat: FlatRow = {
  flatId: 'f1',
  wing: 'B',
  flatNumber: '304',
  occupancyStatus: 'OCCUPIED',
  directoryUpdatedAt: '2026-01-01T00:00:00.000Z',
}

const photoBlob = new Blob([new Uint8Array([0xff, 0xd8, 0xff])], {
  type: 'image/jpeg',
})

function setup(dbName: string, online: boolean) {
  vi.stubGlobal('navigator', { onLine: online })
  const http: IHttpClient = { request: vi.fn() }
  const queue = new IndexedDbOfflineQueue(dbName)
  return { http, queue, gate: new GateService(http, queue) }
}

describe('GateService offline entry with a captured photo', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('skips the photo upload but still persists the queued entry', async () => {
    const { http, queue, gate } = setup('test-offline-photo-skip', false)
    const uploadSpy = vi.spyOn(gate, 'uploadVisitorPhoto')

    const outcome = await submitQuickEntry(gate, {
      flat,
      entryType: 'VISITOR',
      visitorName: 'Offline Visitor',
      vehicle: '',
      photoBlob,
      online: false,
    })

    expect(outcome.mode).toBe('queued')
    expect(outcome.photoSkippedOffline).toBe(true)
    expect(outcome.entry.hasPhoto).toBe(false)
    expect(uploadSpy).not.toHaveBeenCalled()
    expect(http.request).not.toHaveBeenCalled()

    const rows = await queue.peek()
    expect(rows).toHaveLength(1)
    expect(rows[0]?.path).toBe('/api/v1/gate/entries')
    const body = rows[0]?.body as Record<string, unknown>
    expect(body.photoObjectKey).toBeUndefined()
    expect(body.isOfflineCaptured).toBe(true)
    expect(body.visitorName).toBe('Offline Visitor')
    expect(rows[0]?.idempotencyKey).toBe(body.clientIdempotencyKey)
  })

  it('keeps the queued entry listed without a photo flag', async () => {
    const { gate } = setup('test-offline-photo-list', false)
    await submitQuickEntry(gate, {
      flat,
      entryType: 'VISITOR',
      visitorName: 'Listed',
      vehicle: '',
      photoBlob,
      online: false,
    })
    const queued = await gate.listQueuedGateEntries()
    expect(queued).toHaveLength(1)
    expect(queued[0]?.visitorName).toBe('Listed')
    expect(queued[0]?.hasPhoto).toBe(false)
  })

  it('uploads the photo first when online (control)', async () => {
    const { http, queue, gate } = setup('test-online-photo-control', true)
    vi.mocked(http.request)
      .mockResolvedValueOnce({
        status: 201,
        data: { photoObjectKey: 'photos/abc.jpg' },
      })
      .mockRejectedValueOnce(new Error('create failed'))

    const outcome = await submitQuickEntry(gate, {
      flat,
      entryType: 'VISITOR',
      visitorName: 'Online',
      vehicle: '',
      photoBlob,
      online: true,
    })

    expect(vi.mocked(http.request).mock.calls[0]?.[0].path).toBe(
      '/api/v1/gate/photos',
    )
    expect(outcome.photoSkippedOffline).toBe(false)
    expect(outcome.mode).toBe('queued')
    const body = (await queue.peek())[0]?.body as Record<string, unknown>
    expect(body.photoObjectKey).toBe('photos/abc.jpg')
  })
})
