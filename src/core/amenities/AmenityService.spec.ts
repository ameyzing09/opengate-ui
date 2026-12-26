import { describe, expect, it, vi } from 'vitest'
import { ApiClient, ApiError } from '@src/core/http/ApiClient'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import type { IHttpClient } from '@src/core/interfaces/IHttpClient'
import { AmenityService } from '@src/core/amenities/AmenityService'

const CLUBHOUSE = {
  id: 'a1',
  name: 'Clubhouse Hall',
  description: null,
  location: null,
  openMinute: 360,
  closeMinute: 1320,
  slotDurationMinutes: 60,
  maxBookingHours: 4,
  maxAdvanceDays: 30,
  isActive: true,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
}

const BOOKING = {
  id: 'b1',
  amenityId: 'a1',
  startsAt: '2027-01-15T04:30:00.000Z',
  endsAt: '2027-01-15T05:30:00.000Z',
  status: 'CONFIRMED' as const,
  isOwnFlat: false,
}

function jsonResponse(
  status: number,
  body: unknown,
  statusText = '',
): Response {
  return new Response(JSON.stringify(body), {
    status,
    statusText,
    headers: { 'Content-Type': 'application/json' },
  })
}

describe('AmenityService', () => {
  it('parses amenities from the wrappedListSchema envelope', async () => {
    const http: IHttpClient = {
      request: vi.fn().mockResolvedValue({
        status: 200,
        data: { data: [CLUBHOUSE], version: '0.4.0' },
      }),
    }
    const rows = await new AmenityService(http).list()
    expect(rows[0]?.name).toBe('Clubhouse Hall')
    expect(http.request).toHaveBeenCalledWith({
      path: '/api/v1/amenities',
      method: 'GET',
    })
  })

  it('parses day bookings from the wrappedListSchema envelope', async () => {
    const http: IHttpClient = {
      request: vi.fn().mockResolvedValue({
        status: 200,
        data: { data: [BOOKING] },
      }),
    }
    const rows = await new AmenityService(http).dayBookings('a1', '2027-01-15')
    expect(rows).toHaveLength(1)
    expect(rows[0]?.isOwnFlat).toBe(false)
    expect(http.request).toHaveBeenCalledWith({
      path: '/api/v1/amenities/a1/bookings?date=2027-01-15',
      method: 'GET',
    })
  })

  it('rejects a bare amenity array that skips the list envelope', async () => {
    const http: IHttpClient = {
      request: vi.fn().mockResolvedValue({ status: 200, data: [CLUBHOUSE] }),
    }
    await expect(new AmenityService(http).list()).rejects.toThrow()
  })

  it('propagates 409 overlap without an empty error string', async () => {
    const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(
      jsonResponse(
        409,
        {
          code: 'BOOKING_SLOT_CONFLICT',
          message: 'Selected time slot overlaps with an existing booking',
        },
        'Conflict',
      ),
    )
    const svc = new AmenityService(
      new ApiClient({ baseUrl: 'http://api.test', fetchFn }),
    )
    const error = await svc
      .book('a1', {
        startsAt: '2027-01-15T04:30:00.000Z',
        endsAt: '2027-01-15T05:30:00.000Z',
      })
      .catch((e: unknown) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect((error as ApiError).status).toBe(409)
    expect((error as ApiError).message).toBe(
      'Selected time slot overlaps with an existing booking',
    )
    expect(getApiErrorMessage(error).trim().length).toBeGreaterThan(0)
    expect((error as ApiError).body).toMatchObject({
      code: 'BOOKING_SLOT_CONFLICT',
    })
  })

  it('never returns an empty error string for a 409 with a blank message', async () => {
    const fetchFn = vi
      .fn<typeof fetch>()
      .mockResolvedValue(jsonResponse(409, { message: '' }, 'Conflict'))
    const svc = new AmenityService(
      new ApiClient({ baseUrl: 'http://api.test', fetchFn }),
    )
    const error = await svc
      .book('a1', {
        startsAt: '2027-01-15T04:30:00.000Z',
        endsAt: '2027-01-15T05:30:00.000Z',
      })
      .catch((e: unknown) => e)

    expect((error as ApiError).status).toBe(409)
    expect((error as ApiError).message.trim().length).toBeGreaterThan(0)
    expect(getApiErrorMessage(error).trim().length).toBeGreaterThan(0)
  })
})
