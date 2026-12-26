import { describe, expect, it, vi } from 'vitest'
import { ApiClient, ApiError } from '@src/core/http/ApiClient'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import type { IHttpClient } from '@src/core/interfaces/IHttpClient'
import { HelpdeskService } from '@src/core/helpdesk/HelpdeskService'

const ticket = {
  id: 't1',
  ticketNumber: 'HD-001',
  flatId: 'f1',
  wing: 'B',
  flatNumber: '304',
  category: 'PLUMBING' as const,
  priority: 'MEDIUM' as const,
  status: 'OPEN' as const,
  title: 'Leak',
  description: 'Kitchen',
  hasIssuePhoto: true,
  hasResolutionPhoto: false,
  assignedToName: null,
  resolutionNote: null,
  resolvedAt: null,
  rating: null,
  ratingComment: null,
  ratedAt: null,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
}

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

describe('HelpdeskService', () => {
  it('parses tickets from the wrappedListSchema envelope', async () => {
    const http: IHttpClient = {
      request: vi.fn().mockResolvedValue({
        status: 200,
        data: { data: [ticket], version: '0.4.0' },
      }),
    }
    const rows = await new HelpdeskService(http).list({ status: 'OPEN' })
    expect(rows).toHaveLength(1)
    expect(rows[0]?.ticketNumber).toBe('HD-001')
    expect(http.request).toHaveBeenCalledWith({
      path: '/api/v1/helpdesk/tickets?status=OPEN',
      method: 'GET',
    })
  })

  it('rejects a bare ticket array that skips the list envelope', async () => {
    const http: IHttpClient = {
      request: vi.fn().mockResolvedValue({ status: 200, data: [ticket] }),
    }
    await expect(new HelpdeskService(http).list()).rejects.toThrow()
  })

  it('uploads a photo then creates the ticket with that token', async () => {
    const http: IHttpClient = {
      request: vi
        .fn()
        .mockResolvedValueOnce({
          status: 201,
          data: { photoToken: 'helpdesk-photos/abc.jpg' },
        })
        .mockResolvedValueOnce({ status: 201, data: ticket }),
    }
    const svc = new HelpdeskService(http)
    const token = await svc.uploadPhoto(new Blob(['x'], { type: 'image/jpeg' }))
    const created = await svc.create({
      category: 'PLUMBING',
      priority: 'MEDIUM',
      title: 'Leak',
      description: 'Kitchen',
      issuePhotoKey: token,
    })

    expect(token).toBe('helpdesk-photos/abc.jpg')
    expect(created.id).toBe('t1')
    const calls = vi.mocked(http.request).mock.calls
    expect(calls).toHaveLength(2)
    expect(calls[0]?.[0].path).toBe('/api/v1/helpdesk/photos')
    expect(calls[0]?.[0].method).toBe('POST')
    expect(calls[0]?.[0].formData).toBeInstanceOf(FormData)
    expect(calls[1]?.[0]).toMatchObject({
      path: '/api/v1/helpdesk/tickets',
      method: 'POST',
      body: expect.objectContaining({
        issuePhotoKey: 'helpdesk-photos/abc.jpg',
      }),
    })
  })

  it('surfaces a non-empty 409 when rating fails', async () => {
    const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(
      jsonResponse(409, {
        code: 'ALREADY_RATED',
        message: 'Ticket has already been rated',
      }),
    )
    const svc = new HelpdeskService(
      new ApiClient({ baseUrl: 'http://api.test', fetchFn }),
    )
    const error = await svc.rate('t1', { rating: 5 }).catch((e: unknown) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect((error as ApiError).status).toBe(409)
    expect((error as ApiError).message).toBe('Ticket has already been rated')
    expect(getApiErrorMessage(error).length).toBeGreaterThan(0)
    expect(fetchFn.mock.calls[0]?.[0]).toBe(
      'http://api.test/api/v1/helpdesk/tickets/t1/rating',
    )
  })

  it('never surfaces an empty string when a 409 rating body has no message', async () => {
    const fetchFn = vi
      .fn<typeof fetch>()
      .mockResolvedValue(jsonResponse(409, { code: 'ALREADY_RATED' }))
    const svc = new HelpdeskService(
      new ApiClient({ baseUrl: 'http://api.test', fetchFn }),
    )
    const error = await svc.rate('t1', { rating: 5 }).catch((e: unknown) => e)
    expect((error as ApiError).status).toBe(409)
    expect(getApiErrorMessage(error).trim().length).toBeGreaterThan(0)
  })
})
