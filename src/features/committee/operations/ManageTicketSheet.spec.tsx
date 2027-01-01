import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import '@src/i18n/config'
import { AppServicesProvider } from '@src/app/services/AppServicesProvider'
import type { HelpdeskTicket } from '@src/core/api/helpdeskSchemas'
import { ManageTicketSheet } from '@src/features/committee/operations/ManageTicketSheet'

function ticket(
  overrides: Partial<HelpdeskTicket> &
    Pick<HelpdeskTicket, 'id' | 'ticketNumber'>,
): HelpdeskTicket {
  return {
    flatId: 'f1',
    wing: 'B',
    flatNumber: '304',
    category: 'HOUSEKEEPING',
    priority: 'MEDIUM',
    status: 'OPEN',
    title: 'Staff asking for money',
    description: 'Lobby',
    hasIssuePhoto: false,
    hasResolutionPhoto: false,
    assignedToName: null,
    resolutionNote: null,
    resolvedAt: null,
    rating: null,
    ratingComment: null,
    ratedAt: null,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  }
}

describe('ManageTicketSheet', () => {
  it('does not keep assign or note drafts when opening another ticket', async () => {
    const user = userEvent.setup()
    const first = ticket({ id: 't1', ticketNumber: 'HD-2027-0002' })
    const second = ticket({ id: 't2', ticketNumber: 'HD-2027-0001' })
    const { rerender } = render(
      <AppServicesProvider>
        <ManageTicketSheet ticket={first} onClose={vi.fn()} onSaved={vi.fn()} />
      </AppServicesProvider>,
    )

    await user.type(
      screen.getByLabelText(/assign to staff or vendor/i),
      'Vendor',
    )
    await user.type(
      screen.getByLabelText(/resolution note/i),
      'Resolved replacement capacitor',
    )

    rerender(
      <AppServicesProvider>
        <ManageTicketSheet ticket={null} onClose={vi.fn()} onSaved={vi.fn()} />
      </AppServicesProvider>,
    )
    rerender(
      <AppServicesProvider>
        <ManageTicketSheet
          ticket={second}
          onClose={vi.fn()}
          onSaved={vi.fn()}
        />
      </AppServicesProvider>,
    )

    expect(screen.getByLabelText(/assign to staff or vendor/i)).toHaveValue('')
    expect(screen.getByLabelText(/resolution note/i)).toHaveValue('')
  })

  it('prefills the current assignee for the opened ticket', () => {
    render(
      <AppServicesProvider>
        <ManageTicketSheet
          ticket={ticket({
            id: 't3',
            ticketNumber: 'HD-2027-0003',
            assignedToName: 'Lift vendor',
          })}
          onClose={vi.fn()}
          onSaved={vi.fn()}
        />
      </AppServicesProvider>,
    )

    expect(screen.getByLabelText(/assign to staff or vendor/i)).toHaveValue(
      'Lift vendor',
    )
  })
})
