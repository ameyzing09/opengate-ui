import { describe, expect, it } from 'vitest'
import type { GateEntry } from '@src/core/api/gateSchemas'
import { sortPendingGateAlerts } from '@src/features/resident/pendingGateAlertSort'

function entry(
  partial: Pick<GateEntry, 'id' | 'entryType' | 'createdAt'>,
): GateEntry {
  return {
    ...partial,
    clientIdempotencyKey: partial.id,
    flatId: 'f1',
    status: 'PENDING',
    hasPhoto: false,
    isHighPriority: partial.entryType === 'CHILD_EXIT',
    isOfflineCaptured: false,
    clientCapturedAt: partial.createdAt,
  }
}

describe('sortPendingGateAlerts', () => {
  it('orders CHILD_EXIT before other types', () => {
    const items = sortPendingGateAlerts([
      entry({
        id: 'd1',
        entryType: 'DELIVERY',
        createdAt: '2026-01-02T10:00:00.000Z',
      }),
      entry({
        id: 'c1',
        entryType: 'CHILD_EXIT',
        createdAt: '2026-01-01T10:00:00.000Z',
      }),
    ])
    expect(items.map((e) => e.id)).toEqual(['c1', 'd1'])
  })
})
