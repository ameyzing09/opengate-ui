import { describe, expect, it, vi } from 'vitest'
import { ApiClient, ApiError } from '@src/core/http/ApiClient'
import type { IHttpClient } from '@src/core/interfaces/IHttpClient'
import { DailyHelpService } from '@src/core/daily-help/DailyHelpService'

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

const RECORD = {
  id: 'r1',
  staffId: 's1',
  fullName: 'Sunita',
  direction: 'IN',
  recordedAt: '2026-01-01T06:00:00.000Z',
}

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

describe('DailyHelpService', () => {
  it('parses staff list from API', async () => {
    const http: IHttpClient = {
      request: vi.fn().mockResolvedValue({
        status: 200,
        data: {
          data: [
            {
              id: 's1',
              fullName: 'Sunita',
              role: 'MAID',
              isActive: true,
              currentStatus: 'IN',
              linkedFlats: [{ flatId: 'f1', wing: 'A', flatNumber: '101' }],
            },
          ],
          version: '0.3.0',
        },
      }),
    }
    const items = await new DailyHelpService(http).list()
    expect(items[0]?.fullName).toBe('Sunita')
  })

  it('checkInOut POSTs the PIN with a UUID clientIdempotencyKey', async () => {
    const http: IHttpClient = {
      request: vi.fn().mockResolvedValue({ status: 201, data: RECORD }),
    }
    const dto = {
      pinOrQrToken: '482910',
      clientIdempotencyKey: crypto.randomUUID(),
    }
    const record = await new DailyHelpService(http).checkInOut(dto)

    expect(record.direction).toBe('IN')
    expect(http.request).toHaveBeenCalledTimes(1)
    const call = vi.mocked(http.request).mock.calls[0]?.[0]
    expect(call?.path).toBe('/api/v1/daily-help/check-in-out')
    expect(call?.method).toBe('POST')
    expect(call?.body).toEqual(dto)
    const key = (call?.body as typeof dto).clientIdempotencyKey
    expect(key).toMatch(UUID_RE)
  })

  it('forwards an explicit OUT direction unchanged', async () => {
    const http: IHttpClient = {
      request: vi.fn().mockResolvedValue({
        status: 201,
        data: { ...RECORD, direction: 'OUT' },
      }),
    }
    const dto = {
      pinOrQrToken: 'OPENGATE:HELP:token',
      clientIdempotencyKey: crypto.randomUUID(),
      direction: 'OUT' as const,
    }
    const record = await new DailyHelpService(http).checkInOut(dto)
    expect(record.direction).toBe('OUT')
    expect(vi.mocked(http.request).mock.calls[0]?.[0].body).toEqual(dto)
  })

  it('propagates the identical ApiError instance from the HTTP client', async () => {
    const failure = new ApiError(404, 'Invalid or inactive credential')
    const http: IHttpClient = {
      request: vi.fn().mockRejectedValue(failure),
    }
    const pending = new DailyHelpService(http).checkInOut({
      pinOrQrToken: '000000',
      clientIdempotencyKey: crypto.randomUUID(),
    })
    await expect(pending).rejects.toBe(failure)
  })

  it('surfaces a clean ApiError (status + message) via ApiClient on 404', async () => {
    const fetchFn = vi
      .fn<typeof fetch>()
      .mockResolvedValue(
        jsonResponse(404, { message: 'Invalid or inactive credential' }),
      )
    const service = new DailyHelpService(
      new ApiClient({ baseUrl: 'http://api.test', fetchFn }),
    )
    const error = await service
      .checkInOut({
        pinOrQrToken: '000000',
        clientIdempotencyKey: crypto.randomUUID(),
      })
      .catch((e: unknown) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect((error as ApiError).status).toBe(404)
    expect((error as ApiError).message).toBe('Invalid or inactive credential')
    const [url, init] = fetchFn.mock.calls[0] ?? []
    expect(url).toBe('http://api.test/api/v1/daily-help/check-in-out')
    const sent = JSON.parse(String(init?.body)) as Record<string, string>
    expect(sent.clientIdempotencyKey).toMatch(UUID_RE)
  })

  it('propagates network failures without swallowing them', async () => {
    const http: IHttpClient = {
      request: vi.fn().mockRejectedValue(new TypeError('Failed to fetch')),
    }
    await expect(
      new DailyHelpService(http).checkInOut({
        pinOrQrToken: '482910',
        clientIdempotencyKey: crypto.randomUUID(),
      }),
    ).rejects.toThrow(TypeError)
  })
})
