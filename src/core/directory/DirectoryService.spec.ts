import { describe, expect, it, vi } from 'vitest'
import { ApiClient, ApiError } from '@src/core/http/ApiClient'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import type { IHttpClient } from '@src/core/interfaces/IHttpClient'
import { DirectoryService } from '@src/core/directory/DirectoryService'

const detail = {
  id: 'f1',
  wing: 'B',
  flatNumber: '304',
  occupancyStatus: 'OCCUPIED' as const,
  members: [],
  pets: [],
  emergencyContacts: [],
}

const listItem = {
  id: 'f1',
  wing: 'B',
  flatNumber: '304',
  occupancyStatus: 'OCCUPIED' as const,
  memberCount: 2,
  petCount: 1,
  activeTenantCount: 0,
}

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

describe('DirectoryService', () => {
  it('parses my-flat detail', async () => {
    const http: IHttpClient = {
      request: vi.fn().mockResolvedValue({ status: 200, data: detail }),
    }
    const row = await new DirectoryService(http).myFlat()
    expect(row.flatNumber).toBe('304')
  })

  it('parses flats list wrappedListSchema envelope', async () => {
    const http: IHttpClient = {
      request: vi.fn().mockResolvedValue({
        status: 200,
        data: { data: [listItem], version: '0.5.1' },
      }),
    }
    const rows = await new DirectoryService(http).listFlats({
      wing: 'B',
      q: ' 304 ',
    })
    expect(rows).toHaveLength(1)
    expect(http.request).toHaveBeenCalledWith({
      path: '/api/v1/directory/flats?wing=B&q=304',
      method: 'GET',
    })
  })

  it('rejects a bare flats array that skips the list envelope', async () => {
    const http: IHttpClient = {
      request: vi.fn().mockResolvedValue({ status: 200, data: [listItem] }),
    }
    await expect(new DirectoryService(http).listFlats()).rejects.toThrow()
  })

  it('adds and removes a family member', async () => {
    const member = {
      id: 'm1',
      fullName: 'A',
      relation: 'OWNER' as const,
      phone: null,
      isPrimaryContact: true,
      isEmergencyContact: false,
    }
    const http: IHttpClient = {
      request: vi
        .fn()
        .mockResolvedValueOnce({ status: 201, data: member })
        .mockResolvedValueOnce({ status: 204, data: undefined }),
    }
    const svc = new DirectoryService(http)
    const created = await svc.addMember('f1', {
      fullName: 'A',
      relation: 'OWNER',
      isPrimaryContact: true,
    })
    expect(created.id).toBe('m1')
    await svc.removeMember('f1', 'm1')
    expect(http.request).toHaveBeenLastCalledWith({
      path: '/api/v1/directory/flats/f1/members/m1',
      method: 'DELETE',
    })
  })

  it('adds and removes a pet', async () => {
    const pet = {
      id: 'p1',
      name: 'Bruno',
      species: 'DOG' as const,
      breed: 'Indie',
      vaccinationValidUntil: null,
    }
    const http: IHttpClient = {
      request: vi
        .fn()
        .mockResolvedValueOnce({ status: 201, data: pet })
        .mockResolvedValueOnce({ status: 204, data: undefined }),
    }
    const svc = new DirectoryService(http)
    const created = await svc.addPet('f1', {
      name: 'Bruno',
      species: 'DOG',
    })
    expect(created.name).toBe('Bruno')
    await svc.removePet('f1', 'p1')
    expect(http.request).toHaveBeenLastCalledWith({
      path: '/api/v1/directory/flats/f1/pets/p1',
      method: 'DELETE',
    })
  })

  it('adds and removes an emergency contact', async () => {
    const contact = {
      id: 'c1',
      contactName: 'Neighbour',
      relation: 'Neighbour',
      phone: '+919811110202',
    }
    const http: IHttpClient = {
      request: vi
        .fn()
        .mockResolvedValueOnce({ status: 201, data: contact })
        .mockResolvedValueOnce({ status: 204, data: undefined }),
    }
    const svc = new DirectoryService(http)
    const created = await svc.addEmergencyContact('f1', {
      contactName: 'Neighbour',
      relation: 'Neighbour',
      phone: '+919811110202',
    })
    expect(created.id).toBe('c1')
    await svc.removeEmergencyContact('f1', 'c1')
    expect(http.request).toHaveBeenLastCalledWith({
      path: '/api/v1/directory/flats/f1/emergency-contacts/c1',
      method: 'DELETE',
    })
  })

  it('propagates API errors with a non-empty message', async () => {
    const fetchFn = vi
      .fn<typeof fetch>()
      .mockResolvedValue(
        jsonResponse(500, { message: 'Directory unavailable' }),
      )
    const svc = new DirectoryService(
      new ApiClient({ baseUrl: 'http://api.test', fetchFn }),
    )
    const error = await svc.myFlat().catch((e: unknown) => e)
    expect(error).toBeInstanceOf(ApiError)
    expect((error as ApiError).status).toBe(500)
    expect(getApiErrorMessage(error).trim().length).toBeGreaterThan(0)
  })
})
