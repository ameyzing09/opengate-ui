import { describe, expect, it, vi } from 'vitest'
import { ZodError } from 'zod'
import { ApiClient, ApiError } from '@src/core/http/ApiClient'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import type { IHttpClient } from '@src/core/interfaces/IHttpClient'
import { LedgerService } from '@src/core/ledger/LedgerService'
import { formatInrFromPaise } from '@src/core/ledger/formatInrFromPaise'

const bill = {
  id: 'b1',
  flatId: 'f1',
  wing: 'A',
  flatNumber: '101',
  billingPeriod: '2026-11',
  amountPaise: 450_000,
  paidPaise: 0,
  dueDate: '2026-11-15',
  status: 'OVERDUE' as const,
  paymentRef: null,
  paidAt: null,
  notes: null,
  createdAt: '2026-01-01T00:00:00.000Z',
}

const expense = {
  id: 'e1',
  title: 'Lift AMC quarterly',
  category: 'VENDOR_AMC' as const,
  vendorName: 'Apex Elevators',
  amountPaise: 4_500_000,
  expenseDate: '2026-12-01',
  paymentMode: 'UPI' as const,
  referenceNumber: null,
  hasReceipt: true,
  createdAt: '2026-01-01T00:00:00.000Z',
}

const defaulter = {
  flatId: 'f1',
  wing: 'A',
  flatNumber: '101',
  unpaidBillsCount: 1,
  totalDuePaise: 450_000,
  oldestDueDate: '2026-11-15',
}

const noc = {
  id: 'n1',
  nocNumber: 'NOC-2026-001',
  flatId: 'f2',
  wing: 'B',
  flatNumber: '304',
  purpose: 'Sale deed',
  issuedAt: '2026-12-28T00:00:00.000Z',
}

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

describe('LedgerService', () => {
  it('formats INR amounts from paise', () => {
    expect(formatInrFromPaise(450_000)).toBe('₹4,500')
    expect(formatInrFromPaise(450_050)).toBe('₹4,500.50')
  })

  it('parses bills, expenses, and defaulters from wrapped lists', async () => {
    const http: IHttpClient = {
      request: vi
        .fn()
        .mockResolvedValueOnce({ status: 200, data: { data: [bill] } })
        .mockResolvedValueOnce({ status: 200, data: { data: [expense] } })
        .mockResolvedValueOnce({ status: 200, data: { data: [defaulter] } }),
    }
    const svc = new LedgerService(http)
    expect((await svc.listBills())[0]?.status).toBe('OVERDUE')
    expect((await svc.listExpenses())[0]?.vendorName).toBe('Apex Elevators')
    expect((await svc.listDefaulters())[0]?.flatNumber).toBe('101')
  })

  it('issues NOC and parses certificate payload', async () => {
    const http: IHttpClient = {
      request: vi.fn().mockResolvedValue({ status: 201, data: noc }),
    }
    const saved = await new LedgerService(http).issueNoc('f2', {
      purpose: 'Sale deed',
    })
    expect(saved.flatNumber).toBe('304')
    expect(http.request).toHaveBeenCalledWith({
      path: '/api/v1/ledger/flats/f2/noc',
      method: 'POST',
      body: { purpose: 'Sale deed' },
    })
  })

  it('propagates 409 PENDING_DUES_EXIST on issueNoc with non-empty message', async () => {
    const fetchFn = vi.fn().mockResolvedValue(
      jsonResponse(409, {
        code: 'PENDING_DUES_EXIST',
        message: 'Flat has pending maintenance dues',
      }),
    )
    const svc = new LedgerService(
      new ApiClient({ baseUrl: 'http://api.test', fetchFn }),
    )
    const err = await svc
      .issueNoc('f1', { purpose: 'Transfer' })
      .catch((e: unknown) => e)
    expect(err).toBeInstanceOf(ApiError)
    expect((err as ApiError).status).toBe(409)
    const msg = getApiErrorMessage(err)
    expect(msg.trim().length).toBeGreaterThan(0)
    expect(msg).toMatch(/pending|dues/i)
  })

  it('uploads expense receipts via multipart PDF', async () => {
    const http: IHttpClient = {
      request: vi.fn().mockResolvedValue({ status: 201, data: expense }),
    }
    const pdf = new File(['%PDF-1.4\n'], 'receipt.pdf', {
      type: 'application/pdf',
    })
    await new LedgerService(http).createExpense(
      {
        title: 'Paint supplies',
        category: 'REPAIRS',
        vendorName: 'Colors Co',
        amountPaise: 120_000,
        expenseDate: '2026-12-10',
        paymentMode: 'CASH',
      },
      pdf,
    )
    const fd = vi.mocked(http.request).mock.calls[0]?.[0].formData as FormData
    expect(fd.get('title')).toBe('Paint supplies')
    expect((fd.get('file') as File).type).toBe('application/pdf')
  })

  it('rejects invalid list payloads with ZodError', async () => {
    const http: IHttpClient = {
      request: vi.fn().mockResolvedValue({ status: 200, data: { data: [{}] } }),
    }
    await expect(new LedgerService(http).listBills()).rejects.toThrow(ZodError)
  })

  it('parses my-flat ledger envelope', async () => {
    const http: IHttpClient = {
      request: vi.fn().mockResolvedValue({
        status: 200,
        data: {
          totalBilledPaise: 450_000,
          totalPaidPaise: 0,
          outstandingPaise: 450_000,
          bills: [bill],
          nocs: [noc],
        },
      }),
    }
    const ledger = await new LedgerService(http).getMyFlatLedger()
    expect(ledger.outstandingPaise).toBe(450_000)
    expect(ledger.bills[0]?.flatNumber).toBe('101')
    expect(ledger.nocs[0]?.nocNumber).toBe('NOC-2026-001')
  })

  it('fetchReceiptBlob uses blob mimeType', async () => {
    const blob = new Blob(['%PDF'], { type: 'application/pdf' })
    const http: IHttpClient = {
      request: vi.fn().mockResolvedValue({ status: 200, data: blob }),
    }
    const svc = new LedgerService(http)
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:receipt')
    const handle = await svc.fetchReceiptBlob('e1')
    expect(handle.mimeType).toBe('application/pdf')
    handle.revoke()
  })

  it('surfaces ledger POST failures without empty messaging', async () => {
    const fetchFn = vi
      .fn()
      .mockResolvedValue(
        jsonResponse(500, { message: 'Ledger persistence failed' }),
      )
    const svc = new LedgerService(
      new ApiClient({ baseUrl: 'http://api.test', fetchFn }),
    )
    const err = await svc
      .createExpense({
        title: 'X',
        category: 'OTHER',
        vendorName: 'Y',
        amountPaise: 100,
        expenseDate: '2026-12-01',
        paymentMode: 'CASH',
      })
      .catch((e: unknown) => e)
    expect((err as ApiError).status).toBe(500)
    expect(getApiErrorMessage(err)).toMatch(/ledger persistence/i)
  })
})
