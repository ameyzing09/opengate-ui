import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import '@src/i18n/config'
import type { GateEntry } from '@src/core/api/gateSchemas'
import { PendingGateAlertCard } from '@src/features/resident/PendingGateAlertCard'

function baseEntry(entryType: GateEntry['entryType']): GateEntry {
  return {
    id: `id-${entryType}`,
    clientIdempotencyKey: `id-${entryType}`,
    flatId: 'f1',
    wing: 'B',
    flatNumber: '304',
    entryType,
    status: 'PENDING',
    deliveryPartner: entryType === 'DELIVERY' ? 'AMAZON' : undefined,
    visitorName: entryType === 'VISITOR' ? 'Guest' : undefined,
    hasPhoto: false,
    isHighPriority: entryType === 'CHILD_EXIT',
    isOfflineCaptured: false,
    clientCapturedAt: '2026-01-01T10:00:00.000Z',
    createdAt: '2026-01-01T10:00:00.000Z',
  }
}

describe('PendingGateAlertCard', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('never shows Leave at gate except for DELIVERY', () => {
    render(
      <>
        <PendingGateAlertCard
          entry={baseEntry('VISITOR')}
          onDecision={vi.fn()}
        />
        <PendingGateAlertCard
          entry={baseEntry('CHILD_EXIT')}
          onDecision={vi.fn()}
        />
      </>,
    )
    expect(
      screen.queryAllByRole('button', { name: /^leave at gate$/i }),
    ).toHaveLength(0)
    const { unmount } = render(
      <PendingGateAlertCard
        entry={baseEntry('DELIVERY')}
        onDecision={vi.fn()}
      />,
    )
    expect(
      screen.getByRole('button', { name: /^leave at gate$/i }),
    ).toBeVisible()
    unmount()
  })

  it('requires two taps to leave at gate', async () => {
    const user = userEvent.setup()
    const onDecision = vi.fn()
    render(
      <PendingGateAlertCard
        entry={baseEntry('DELIVERY')}
        onDecision={onDecision}
      />,
    )
    const leave = screen.getByRole('button', { name: /^leave at gate$/i })
    await user.click(leave)
    expect(onDecision).not.toHaveBeenCalled()
    await user.click(
      screen.getByRole('button', { name: /tap again to leave/i }),
    )
    expect(onDecision).toHaveBeenCalledWith('LEAVE_AT_GATE')
  })
})
