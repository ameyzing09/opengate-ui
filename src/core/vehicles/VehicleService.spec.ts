import { describe, expect, it, vi } from 'vitest'
import { ApiClient, ApiError } from '@src/core/http/ApiClient'
import type { IHttpClient } from '@src/core/interfaces/IHttpClient'
import { VehicleService } from '@src/core/vehicles/VehicleService'

const VEHICLE = {
  id: 'v1',
  displayPlate: 'MH 12 AB 1234',
  vehicleType: 'FOUR_WHEELER',
  makeModel: null,
  stickerNumber: 'S-12',
  wing: 'B',
  flatNumber: '304',
}

function httpReturning(items: unknown[]): IHttpClient {
  return {
    request: vi.fn().mockResolvedValue({
      status: 200,
      data: { data: items, version: '0.3.0' },
    }),
  }
}

function pathOf(http: IHttpClient): string | undefined {
  return vi.mocked(http.request).mock.calls[0]?.[0].path
}

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

describe('VehicleService', () => {
  it('parses guard search results', async () => {
    const http = httpReturning([VEHICLE])
    const items = await new VehicleService(http).search('MH 12')
    expect(items[0]?.displayPlate).toBe('MH 12 AB 1234')
  })

  it('URL-encodes spaces in the search query', async () => {
    const http = httpReturning([VEHICLE])
    await new VehicleService(http).search('MH 12 AB')
    expect(pathOf(http)).toBe('/api/v1/vehicles/search?q=MH+12+AB')
  })

  it('trims whitespace and sends partial plates as-is', async () => {
    const http = httpReturning([VEHICLE])
    await new VehicleService(http).search('  1234  ')
    expect(pathOf(http)).toBe('/api/v1/vehicles/search?q=1234')
  })

  it('escapes reserved characters so they cannot inject params', async () => {
    const http = httpReturning([])
    await new VehicleService(http).search('A&admin=1#frag?x')
    const path = pathOf(http) ?? ''
    expect(path).toBe('/api/v1/vehicles/search?q=A%26admin%3D1%23frag%3Fx')
    const params = new URL(path, 'http://x').searchParams
    expect([...params.keys()]).toEqual(['q'])
    expect(params.get('q')).toBe('A&admin=1#frag?x')
  })

  it('propagates the identical 409 ApiError on duplicate plate', async () => {
    const conflict = new ApiError(409, 'Plate already registered', {
      code: 'PLATE_EXISTS',
    })
    const http: IHttpClient = { request: vi.fn().mockRejectedValue(conflict) }
    const pending = new VehicleService(http).create({
      plateNumber: 'MH12AB1234',
      vehicleType: 'FOUR_WHEELER',
    })
    await expect(pending).rejects.toBe(conflict)
  })

  it('exposes status 409, message and body code via ApiClient', async () => {
    const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(
      jsonResponse(409, {
        code: 'PLATE_EXISTS',
        message: 'A vehicle with this plate is already registered',
      }),
    )
    const service = new VehicleService(
      new ApiClient({ baseUrl: 'http://api.test', fetchFn }),
    )
    const error = await service
      .create({
        plateNumber: 'MH12AB1234',
        vehicleType: 'FOUR_WHEELER',
      })
      .catch((e: unknown) => e)

    expect(error).toBeInstanceOf(ApiError)
    const apiError = error as ApiError
    expect(apiError.status).toBe(409)
    expect(apiError.message).toBe(
      'A vehicle with this plate is already registered',
    )
    expect(apiError.body).toMatchObject({ code: 'PLATE_EXISTS' })
    expect(fetchFn.mock.calls[0]?.[0]).toBe('http://api.test/api/v1/vehicles')
  })

  it('propagates 409 from update (sticker already taken)', async () => {
    const http: IHttpClient = {
      request: vi
        .fn()
        .mockRejectedValue(new ApiError(409, 'Sticker already assigned')),
    }
    await expect(
      new VehicleService(http).update('v1', { stickerNumber: 'S-1' }),
    ).rejects.toMatchObject({ status: 409 })
  })
})
