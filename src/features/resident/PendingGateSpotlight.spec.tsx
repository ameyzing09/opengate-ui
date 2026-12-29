import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import '@src/i18n/config'
import type { GateEntry } from '@src/core/api/gateSchemas'
import { PendingGateSpotlight } from '@src/features/resident/PendingGateSpotlight'
import * as spotlightState from '@src/features/resident/usePendingGateSpotlightState'

vi.mock('@src/features/resident/usePendingGateSpotlightState')

function mockEntry(id: string, entryType: GateEntry['entryType']): GateEntry {
  return {
    id,
    clientIdempotencyKey: id,
    flatId: 'f1',
    entryType,
    status: 'PENDING',
    deliveryPartner: entryType === 'DELIVERY' ? 'AMAZON' : undefined,
    hasPhoto: false,
    isHighPriority: entryType === 'CHILD_EXIT',
    isOfflineCaptured: false,
    clientCapturedAt: '2026-01-01T10:00:00.000Z',
    createdAt: '2026-01-01T10:00:00.000Z',
  }
}

const noop = vi.fn()

function mockSpotlightState(
  override: Partial<
    ReturnType<typeof spotlightState.usePendingGateSpotlightState>
  >,
) {
  const delivery = mockEntry('d1', 'DELIVERY')
  const child = mockEntry('c1', 'CHILD_EXIT')
  const defaults: ReturnType<
    typeof spotlightState.usePendingGateSpotlightState
  > = {
    pending: [child, delivery],
    entry: child,
    index: 0,
    setIndex: vi.fn(),
    deciding: null,
    decisionError: null,
    failedId: null,
    clearError: noop,
    decide: vi.fn(),
  }
  vi.mocked(spotlightState.usePendingGateSpotlightState).mockReturnValue({
    ...defaults,
    ...override,
  })
}

describe('PendingGateSpotlight', () => {
  it('is hidden when there are no pending alerts', () => {
    mockSpotlightState({ pending: [], entry: null })
    render(
      <PendingGateSpotlight
        active
        onPendingCount={noop}
        onToast={noop}
        onCountsRefresh={noop}
        onViewAll={noop}
      />,
    )
    expect(screen.queryByRole('region')).not.toBeInTheDocument()
  })

  it('shows child security copy for CHILD_EXIT', () => {
    mockSpotlightState({ entry: mockEntry('c1', 'CHILD_EXIT'), index: 0 })
    render(
      <PendingGateSpotlight
        active
        onPendingCount={noop}
        onToast={noop}
        onCountsRefresh={noop}
        onViewAll={noop}
      />,
    )
    expect(screen.getByRole('region', { name: /child security alert/i }))
    expect(
      screen.getByRole('button', { name: /slide to allow exit/i }),
    ).toBeVisible()
    expect(
      screen.queryByRole('button', { name: /^leave at gate$/i }),
    ).toBeNull()
  })

  it('cycles pager via prev/next controls', async () => {
    const user = userEvent.setup()
    const setIndex = vi.fn()
    mockSpotlightState({
      pending: [mockEntry('c1', 'CHILD_EXIT'), mockEntry('d1', 'DELIVERY')],
      index: 0,
      setIndex,
    })
    render(
      <PendingGateSpotlight
        active
        onPendingCount={noop}
        onToast={noop}
        onCountsRefresh={noop}
        onViewAll={noop}
      />,
    )
    expect(screen.getByText('1 / 2')).toBeVisible()
    await user.click(screen.getByRole('button', { name: /next alert/i }))
    expect(setIndex).toHaveBeenCalled()
  })
})
