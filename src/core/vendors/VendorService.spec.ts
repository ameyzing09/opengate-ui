import { describe, expect, it, vi } from 'vitest'
import { VendorService } from '@src/core/vendors/VendorService'
import type { IHttpClient } from '@src/core/interfaces/IHttpClient'

const vendor = {
  id: 'v1',
  name: 'LiftCare',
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

describe('VendorService', () => {
  it('parses vendors from wrapped list', async () => {
    const http: IHttpClient = {
      request: vi.fn().mockResolvedValue({
        status: 200,
        data: { data: [vendor] },
      }),
    }
    const rows = await new VendorService(http).list()
    expect(rows[0]?.name).toBe('LiftCare')
  })
})
