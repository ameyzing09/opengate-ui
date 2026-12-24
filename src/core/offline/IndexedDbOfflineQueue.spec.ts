import 'fake-indexeddb/auto'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { IndexedDbOfflineQueue } from '@src/core/offline/IndexedDbOfflineQueue'

describe('IndexedDbOfflineQueue', () => {
  const dbName = `test-queue-${Math.random().toString(36).slice(2)}`
  let queue: IndexedDbOfflineQueue

  beforeEach(() => {
    queue = new IndexedDbOfflineQueue(dbName)
  })

  afterEach(async () => {
    await queue.flush(async () => {})
  })

  it('enqueues with UUID idempotency keys and flushes in FIFO order', async () => {
    const seen: unknown[] = []
    const first = await queue.enqueue({
      path: '/gate/visit',
      method: 'POST',
      body: { plate: 'MH12' },
    })
    const second = await queue.enqueue({
      path: '/gate/visit',
      method: 'POST',
      body: { plate: 'MH13' },
    })

    expect(first).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
    )
    expect(second).not.toEqual(first)

    const handler = vi.fn(async (item) => {
      seen.push(item.body)
    })

    await queue.flush(handler)
    expect(handler).toHaveBeenCalledTimes(2)
    expect(seen).toEqual([{ plate: 'MH12' }, { plate: 'MH13' }])
    expect(await queue.peek()).toHaveLength(0)
  })

  it('sets error status when handler rejects and recovers on next flush', async () => {
    const snapshots: string[] = []
    queue.subscribe((s) => snapshots.push(s.status))
    await queue.enqueue({ path: '/a', method: 'POST', body: {} })

    await expect(
      queue.flush(async () => {
        throw new Error('network')
      }),
    ).rejects.toThrow('network')
    expect(snapshots).toContain('error')

    await queue.flush(async () => {})
    expect(await queue.peek()).toHaveLength(0)
    expect(snapshots.at(-1)).toBe('idle')
  })

  it('serializes concurrent flush calls', async () => {
    let calls = 0
    await queue.enqueue({ path: '/a', method: 'POST', body: { n: 1 } })

    const handler = vi.fn(async () => {
      calls += 1
      await new Promise((r) => setTimeout(r, 30))
    })

    const first = queue.flush(handler)
    const second = queue.flush(handler)
    await Promise.all([first, second])

    expect(handler).toHaveBeenCalledTimes(1)
    expect(calls).toBe(1)
  })
})
