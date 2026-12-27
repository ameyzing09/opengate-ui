import { describe, expect, it, vi } from 'vitest'
import { LedgerService } from '@src/core/ledger/LedgerService'
import type { IHttpClient } from '@src/core/interfaces/IHttpClient'

const bill = {
  id: 'b1',
  flatId: 'f1',
  wing: 'A',
  flatNumber: '101',
  billingPeriod: '2026-12',
  amountPaise: 500_000,
  paidPaise: 0,
  dueDate: '2026-12-15',
  status: 'PENDING' as const,
  paymentRef: null,
  paidAt: null,
  notes: null,
  createdAt: '2026-01-01T00:00:00.000Z',
}

describe('LedgerService', () => {
  it('parses bills from wrapped list', async () => {
    const http: IHttpClient = {
      request: vi.fn().mockResolvedValue({
        status: 200,
        data: { data: [bill] },
      }),
    }
    const rows = await new LedgerService(http).listBills()
    expect(rows[0]?.billingPeriod).toBe('2026-12')
  })

  it('parses my-flat ledger envelope', async () => {
    const http: IHttpClient = {
      request: vi.fn().mockResolvedValue({
        status: 200,
        data: {
          totalBilledPaise: 500_000,
          totalPaidPaise: 0,
          outstandingPaise: 500_000,
          bills: [bill],
          nocs: [],
        },
      }),
    }
    const ledger = await new LedgerService(http).getMyFlatLedger()
    expect(ledger.outstandingPaise).toBe(500_000)
  })
})
