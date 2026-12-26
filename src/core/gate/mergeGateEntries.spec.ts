import { describe, expect, it } from 'vitest'
import type { GateEntry } from '@src/core/api/gateSchemas'
import { mergeGateEntries } from '@src/core/gate/mergeGateEntries'

const base: GateEntry = {
  id: '1',
  clientIdempotencyKey: 'k1',
  flatId: 'f',
  entryType: 'VISITOR',
  status: 'PENDING',
  isHighPriority: false,
  hasPhoto: false,
  isOfflineCaptured: false,
  clientCapturedAt: '2026-01-02T00:00:00.000Z',
  createdAt: '2026-01-02T00:00:00.000Z',
}

describe('mergeGateEntries', () => {
  it('dedupes by clientIdempotencyKey and sorts newest first', () => {
    const merged = mergeGateEntries(
      [{ ...base, id: 'a', createdAt: '2026-01-01T00:00:00.000Z' }],
      [{ ...base, id: 'b', createdAt: '2026-01-03T00:00:00.000Z' }],
    )
    expect(merged).toHaveLength(1)
    expect(merged[0]?.id).toBe('b')
  })
})
