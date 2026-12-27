import { describe, expect, it, vi } from 'vitest'
import type { IHttpClient } from '@src/core/interfaces/IHttpClient'
import { KycService } from '@src/core/kyc/KycService'

const lease = {
  id: 'l1',
  flatId: 'f1',
  wing: 'B',
  flatNumber: '304',
  tenantFullName: 'Tenant',
  tenantPhone: '9999999999',
  tenantEmail: null,
  leaseStartDate: '2026-01-01',
  leaseEndDate: '2026-12-31',
  verificationStatus: 'PENDING' as const,
  rejectionReason: null,
  isActive: true,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
}

describe('KycService', () => {
  it('lists leases from envelope', async () => {
    const http: IHttpClient = {
      request: vi.fn().mockResolvedValue({
        status: 200,
        data: { data: [lease] },
      }),
    }
    const rows = await new KycService(http).listLeases({ status: 'PENDING' })
    expect(rows[0]?.tenantFullName).toBe('Tenant')
  })

  it('rejects oversize files before upload', async () => {
    const http: IHttpClient = { request: vi.fn() }
    const big = new File([new Uint8Array(6 * 1024 * 1024)], 'x.pdf', {
      type: 'application/pdf',
    })
    await expect(
      new KycService(http).uploadDocument({
        file: big,
        docType: 'RENT_AGREEMENT',
      }),
    ).rejects.toThrow('KYC_FILE_TOO_LARGE')
    expect(http.request).not.toHaveBeenCalled()
  })

  it('fetches document blob with authenticated GET', async () => {
    const http: IHttpClient = {
      request: vi.fn().mockResolvedValue({
        status: 200,
        data: { size: 4 },
      }),
    }
    const svc = new KycService(http)
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock')
    const handle = await svc.fetchDocumentBlob('d1')
    expect(handle.url).toBe('blob:mock')
    expect(http.request).toHaveBeenCalledWith({
      path: '/api/v1/kyc/documents/d1/file',
      method: 'GET',
      responseType: 'blob',
    })
    handle.revoke()
  })
})
