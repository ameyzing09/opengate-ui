import { describe, expect, it, vi } from 'vitest'
import { ApiClient, ApiError } from '@src/core/http/ApiClient'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import type { IHttpClient } from '@src/core/interfaces/IHttpClient'
import { VendorService } from '@src/core/vendors/VendorService'

const vendor = {
  id: 'v1',
  name: 'Apex Elevators',
  serviceCategory: 'LIFT' as const,
  contactPerson: 'Ravi',
  phone: '9999999999',
  email: null,
  gstNumber: null,
  isActive: true,
  activeContractCount: 1,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
}

const alert = {
  id: 'a1',
  vendorId: 'v1',
  vendorName: 'Apex Elevators',
  contractTitle: 'Lift AMC 2026',
  endDate: '2026-12-15',
  daysRemaining: 12,
  alertSeverity: 'EXPIRING_SOON' as const,
}

const log = {
  id: 'l1',
  vendorId: 'v1',
  contractId: 'c1',
  servicedAt: '2026-12-20T10:00:00.000Z',
  summary: 'Monthly inspection',
  createdAt: '2026-12-20T10:05:00.000Z',
}

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

describe('VendorService', () => {
  it('parses vendor list envelopes with query params', async () => {
    const http: IHttpClient = {
      request: vi.fn().mockResolvedValue({
        status: 200,
        data: { data: [vendor] },
      }),
    }
    const rows = await new VendorService(http).list({ serviceCategory: 'LIFT' })
    expect(rows[0]?.name).toBe('Apex Elevators')
    expect(http.request).toHaveBeenCalledWith({
      path: '/api/v1/vendors?serviceCategory=LIFT',
      method: 'GET',
    })
  })

  it('parses expiring AMC alert envelopes', async () => {
    const http: IHttpClient = {
      request: vi.fn().mockResolvedValue({
        status: 200,
        data: { data: [alert] },
      }),
    }
    const rows = await new VendorService(http).listExpiringAmc(45)
    expect(rows[0]?.alertSeverity).toBe('EXPIRING_SOON')
    expect(http.request).toHaveBeenCalledWith({
      path: '/api/v1/vendors/amc/expiring?withinDays=45',
      method: 'GET',
    })
  })

  it('creates service logs and parses responses', async () => {
    const http: IHttpClient = {
      request: vi.fn().mockResolvedValue({ status: 201, data: log }),
    }
    const saved = await new VendorService(http).createServiceLog('v1', {
      summary: 'Monthly inspection',
      servicedAt: '2026-12-20',
      contractId: 'c1',
    })
    expect(saved.summary).toBe('Monthly inspection')
    expect(http.request).toHaveBeenCalledWith({
      path: '/api/v1/vendors/v1/service-logs',
      method: 'POST',
      body: {
        summary: 'Monthly inspection',
        servicedAt: '2026-12-20',
        contractId: 'c1',
      },
    })
  })

  it('rejects malformed AMC alert payloads with readable errors', async () => {
    const http: IHttpClient = {
      request: vi.fn().mockResolvedValue({
        status: 200,
        data: { data: [{ vendorName: 'X' }] },
      }),
    }
    const err = await new VendorService(http)
      .listExpiringAmc()
      .catch((e: unknown) => e)
    expect(getApiErrorMessage(err).trim().length).toBeGreaterThan(0)
  })

  it('surfaces vendor API failures without empty error messaging', async () => {
    const fetchFn = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(jsonResponse(404, { message: 'Vendor not found' }))
      .mockResolvedValueOnce(
        jsonResponse(500, { message: 'Unexpected vendor error' }),
      )
    const svc = new VendorService(
      new ApiClient({ baseUrl: 'http://api.test', fetchFn }),
    )
    const missing = await svc
      .createServiceLog('bad', {
        summary: 'Test',
        servicedAt: '2026-12-01',
      })
      .catch((e: unknown) => e)
    expect(missing).toBeInstanceOf(ApiError)
    expect(getApiErrorMessage(missing).trim().length).toBeGreaterThan(0)

    const boom = await svc.list().catch((e: unknown) => e)
    expect((boom as ApiError).status).toBe(500)
    expect(getApiErrorMessage(boom)).toMatch(/vendor error/i)
  })
})
