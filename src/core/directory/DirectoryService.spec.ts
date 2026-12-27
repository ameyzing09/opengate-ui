import { describe, expect, it, vi } from 'vitest'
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
  petCount: 0,
  activeTenantCount: 0,
}

describe('DirectoryService', () => {
  it('parses my-flat detail', async () => {
    const http: IHttpClient = {
      request: vi.fn().mockResolvedValue({ status: 200, data: detail }),
    }
    const row = await new DirectoryService(http).myFlat()
    expect(row.flatNumber).toBe('304')
  })

  it('parses flats list envelope', async () => {
    const http: IHttpClient = {
      request: vi.fn().mockResolvedValue({
        status: 200,
        data: { data: [listItem] },
      }),
    }
    const rows = await new DirectoryService(http).listFlats({ wing: 'B' })
    expect(rows).toHaveLength(1)
    expect(http.request).toHaveBeenCalledWith({
      path: '/api/v1/directory/flats?wing=B',
      method: 'GET',
    })
  })

  it('adds a member', async () => {
    const member = {
      id: 'm1',
      fullName: 'A',
      relation: 'OWNER' as const,
      phone: null,
      isPrimaryContact: true,
      isEmergencyContact: false,
    }
    const http: IHttpClient = {
      request: vi.fn().mockResolvedValue({ status: 201, data: member }),
    }
    const created = await new DirectoryService(http).addMember('f1', {
      fullName: 'A',
      relation: 'OWNER',
      isPrimaryContact: true,
    })
    expect(created.id).toBe('m1')
  })
})
