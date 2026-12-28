import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiClient, ApiError } from '@src/core/http/ApiClient'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import type { IHttpClient } from '@src/core/interfaces/IHttpClient'
import { PhotoCompressionService } from '@src/core/gate/PhotoCompressionService'
import { HandoverService } from '@src/core/handover/HandoverService'

const doc = {
  id: 'd1',
  title: 'Society Bylaws',
  category: 'BYLAWS' as const,
  visibility: 'PUBLIC' as const,
  fileName: 'bylaws.pdf',
  mimeType: 'application/pdf',
  sizeBytes: 1200,
  notes: null,
  documentDate: null,
  isArchived: false,
  createdAt: '2026-01-01T00:00:00.000Z',
}

const transfer = {
  id: 't1',
  roleTransferred: 'SECRETARY' as const,
  fromUserId: 'u1',
  toUserId: 'u2',
  initiatedByUserId: 'u1',
  handoverNote: 'Annual rotation',
  effectiveAt: '2026-01-15T00:00:00.000Z',
}

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

describe('HandoverService', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('lists documents and transfers from wrapped envelopes', async () => {
    const http: IHttpClient = {
      request: vi
        .fn()
        .mockResolvedValueOnce({ status: 200, data: { data: [doc] } })
        .mockResolvedValueOnce({ status: 200, data: { data: [transfer] } }),
    }
    const svc = new HandoverService(http)
    const docs = await svc.listDocuments({ visibility: 'PUBLIC' })
    expect(docs[0]?.title).toBe('Society Bylaws')
    expect(http.request).toHaveBeenCalledWith({
      path: '/api/v1/handover/documents?visibility=PUBLIC',
      method: 'GET',
    })
    expect((await svc.listTransfers())[0]?.handoverNote).toBe('Annual rotation')
  })

  it('uploads governance PDFs via multipart formData', async () => {
    const http: IHttpClient = {
      request: vi.fn().mockResolvedValue({ status: 201, data: doc }),
    }
    const pdf = new File(['%PDF-1.4\n'], 'bylaws.pdf', {
      type: 'application/pdf',
    })
    const saved = await new HandoverService(http).uploadDocument({
      file: pdf,
      title: 'Society Bylaws',
      category: 'BYLAWS',
      visibility: 'PUBLIC',
      notes: 'Seed copy',
    })
    expect(saved.id).toBe('d1')
    const fd = vi.mocked(http.request).mock.calls[0]?.[0].formData as FormData
    expect(fd.get('visibility')).toBe('PUBLIC')
    expect(fd.get('notes')).toBe('Seed copy')
    const part = fd.get('file') as File
    expect(part.type).toBe('application/pdf')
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
        data: { ...doc, mimeType: 'image/jpeg', fileName: 'scan.jpg' },
      }),
    }
    const png = new File([new Uint8Array([9])], 'scan.png', {
      type: 'image/png',
    })
    await new HandoverService(http).uploadDocument({
      file: png,
      title: 'Scan',
      category: 'OTHER',
      visibility: 'COMMITTEE_ONLY',
    })
    const part = (
      vi.mocked(http.request).mock.calls[0]?.[0].formData as FormData
    ).get('file') as File
    expect(part.name).toBe('doc.jpg')
  })

  it('fetches document blobs with authenticated GET', async () => {
    const blob = new Blob(['%PDF'], { type: 'application/pdf' })
    const http: IHttpClient = {
      request: vi.fn().mockResolvedValue({ status: 200, data: blob }),
    }
    const svc = new HandoverService(http)
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock')
    const handle = await svc.fetchDocumentBlob('d1')
    expect(handle.url).toBe('blob:mock')
    expect(handle.mimeType).toBe('application/pdf')
    handle.revoke()
  })

  it('lists eligible handover users from wrapped envelope', async () => {
    const user = {
      id: 'u9',
      displayName: 'Priya Shah',
      role: 'SECRETARY' as const,
      flatLabel: 'B-304',
    }
    const http: IHttpClient = {
      request: vi
        .fn()
        .mockResolvedValue({ status: 200, data: { data: [user] } }),
    }
    const rows = await new HandoverService(http).listEligibleUsers()
    expect(rows[0]?.displayName).toBe('Priya Shah')
    expect(http.request).toHaveBeenCalledWith({
      path: '/api/v1/handover/eligible-users',
      method: 'GET',
    })
  })

  it('surfaces API upload errors without empty strings', async () => {
    const fetchFn = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        jsonResponse(400, { message: 'Invalid governance category' }),
      )
      .mockResolvedValueOnce(
        jsonResponse(500, { message: 'Storage backend unavailable' }),
      )
    const svc = new HandoverService(
      new ApiClient({ baseUrl: 'http://api.test', fetchFn }),
    )
    const pdf = new File(['%PDF-1.4\n'], 'x.pdf', { type: 'application/pdf' })
    const bad = await svc
      .uploadDocument({
        file: pdf,
        title: 'X',
        category: 'OTHER',
        visibility: 'PUBLIC',
      })
      .catch((e: unknown) => e)
    expect(bad).toBeInstanceOf(ApiError)
    expect(getApiErrorMessage(bad).trim().length).toBeGreaterThan(0)

    const boom = await svc
      .uploadDocument({
        file: pdf,
        title: 'Y',
        category: 'OTHER',
        visibility: 'PUBLIC',
      })
      .catch((e: unknown) => e)
    expect((boom as ApiError).status).toBe(500)
    expect(getApiErrorMessage(boom).trim().length).toBeGreaterThan(0)
  })
})
