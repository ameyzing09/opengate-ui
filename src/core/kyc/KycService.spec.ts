import { describe, expect, it, vi } from 'vitest'
import { ApiClient, ApiError } from '@src/core/http/ApiClient'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import type { IHttpClient } from '@src/core/interfaces/IHttpClient'
import { PhotoCompressionService } from '@src/core/gate/PhotoCompressionService'
import { KycService, KYC_MAX_BYTES } from '@src/core/kyc/KycService'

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

const alert = {
  id: 'a1',
  flatId: 'f2',
  wing: 'A',
  flatNumber: '101',
  tenantFullName: 'Asha Tenant',
  leaseEndDate: '2026-12-31',
  daysRemaining: 12,
  alertSeverity: 'EXPIRING_SOON' as const,
  verificationStatus: 'VERIFIED' as const,
}

const document = {
  id: 'd1',
  flatId: 'f1',
  tenantLeaseId: null,
  docType: 'RENT_AGREEMENT' as const,
  fileName: 'rent.pdf',
  mimeType: 'application/pdf',
  sizeBytes: 8,
  verificationStatus: 'PENDING' as const,
  reviewNote: null,
  reviewedAt: null,
  createdAt: '2026-01-01T00:00:00.000Z',
}

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

describe('KycService', () => {
  it('lists leases from wrappedListSchema envelope', async () => {
    const http: IHttpClient = {
      request: vi.fn().mockResolvedValue({
        status: 200,
        data: { data: [lease] },
      }),
    }
    const rows = await new KycService(http).listLeases({ status: 'PENDING' })
    expect(rows[0]?.tenantFullName).toBe('Tenant')
    expect(http.request).toHaveBeenCalledWith({
      path: '/api/v1/kyc/leases?status=PENDING',
      method: 'GET',
    })
  })

  it('lists expiring alerts from envelope', async () => {
    const http: IHttpClient = {
      request: vi.fn().mockResolvedValue({
        status: 200,
        data: { data: [alert] },
      }),
    }
    const rows = await new KycService(http).listExpiring(30)
    expect(rows[0]?.flatNumber).toBe('101')
    expect(http.request).toHaveBeenCalledWith({
      path: '/api/v1/kyc/leases/expiring?withinDays=30',
      method: 'GET',
    })
  })

  it('lists documents from envelope', async () => {
    const http: IHttpClient = {
      request: vi.fn().mockResolvedValue({
        status: 200,
        data: { data: [document] },
      }),
    }
    const rows = await new KycService(http).listDocuments({ flatId: 'f1' })
    expect(rows[0]?.docType).toBe('RENT_AGREEMENT')
  })

  it('uploads a PDF via multipart formData unchanged', async () => {
    const http: IHttpClient = {
      request: vi.fn().mockResolvedValue({ status: 201, data: document }),
    }
    const svc = new KycService(http)
    const pdf = new File(['%PDF-1.4\n'], 'lease.pdf', {
      type: 'application/pdf',
    })
    const saved = await svc.uploadDocument({
      file: pdf,
      docType: 'RENT_AGREEMENT',
      flatId: 'f1',
    })
    expect(saved.id).toBe('d1')
    const call = vi.mocked(http.request).mock.calls[0]?.[0]
    expect(call?.path).toBe('/api/v1/kyc/documents')
    expect(call?.method).toBe('POST')
    expect(call?.formData).toBeInstanceOf(FormData)
    const fd = call?.formData as FormData
    const part = fd.get('file')
    expect(part).toBeInstanceOf(File)
    expect((part as File).type).toBe('application/pdf')
    expect(fd.get('docType')).toBe('RENT_AGREEMENT')
    expect(fd.get('flatId')).toBe('f1')
  })

  it('compresses image uploads before multipart POST', async () => {
    const jpeg = new Blob(['jpg'], { type: 'image/jpeg' })
    vi.spyOn(
      PhotoCompressionService.prototype,
      'compressToJpeg',
    ).mockResolvedValue(jpeg)
    const http: IHttpClient = {
      request: vi.fn().mockResolvedValue({
        status: 201,
        data: { ...document, mimeType: 'image/jpeg', fileName: 'kyc.jpg' },
      }),
    }
    const svc = new KycService(http)
    const png = new File([new Uint8Array([1, 2, 3])], 'id.png', {
      type: 'image/png',
    })
    await svc.uploadDocument({ file: png, docType: 'TENANT_ID_PROOF' })
    const fd = vi.mocked(http.request).mock.calls[0]?.[0].formData as FormData
    const part = fd.get('file') as File
    expect(part.name).toBe('kyc.jpg')
    expect(part.type).toBe('image/jpeg')
  })

  it('rejects oversize files before upload', async () => {
    const http: IHttpClient = { request: vi.fn() }
    const big = new File([new Uint8Array(KYC_MAX_BYTES + 1)], 'x.pdf', {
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
    const blob = new Blob(['%PDF-1.4'], { type: 'application/pdf' })
    const http: IHttpClient = {
      request: vi.fn().mockResolvedValue({ status: 200, data: blob }),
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

  it('surfaces 400 and 413 upload errors without empty strings', async () => {
    const fetchFn = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        jsonResponse(400, { message: 'Invalid document type' }),
      )
      .mockResolvedValueOnce(
        jsonResponse(413, { message: 'Payload too large' }),
      )
    const svc = new KycService(
      new ApiClient({ baseUrl: 'http://api.test', fetchFn }),
    )
    const pdf = new File(['%PDF-1.4\n'], 'tiny.pdf', {
      type: 'application/pdf',
    })
    const bad = await svc
      .uploadDocument({ file: pdf, docType: 'RENT_AGREEMENT' })
      .catch((e: unknown) => e)
    expect(bad).toBeInstanceOf(ApiError)
    expect((bad as ApiError).status).toBe(400)
    expect(getApiErrorMessage(bad).trim().length).toBeGreaterThan(0)

    const huge = await svc
      .uploadDocument({ file: pdf, docType: 'RENT_AGREEMENT' })
      .catch((e: unknown) => e)
    expect(huge).toBeInstanceOf(ApiError)
    expect((huge as ApiError).status).toBe(413)
    expect(getApiErrorMessage(huge).trim().length).toBeGreaterThan(0)
  })
})
