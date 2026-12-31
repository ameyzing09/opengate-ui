import { describe, expect, it, vi } from 'vitest'
import { ApiClient, ApiError } from '@src/core/http/ApiClient'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import type { IHttpClient } from '@src/core/interfaces/IHttpClient'
import { OnboardingService } from '@src/core/onboarding/OnboardingService'

const societyInfo = {
  isBootstrapped: true,
  societyName: 'Demo',
  societyCode: 'OPENGATE1',
  defaultLocale: 'en',
  minMobileVersion: '0.8.0',
  selfRegistrationEnabled: true,
}

const readiness = {
  totalFlats: 120,
  activatedFlats: 40,
  pendingRequests: 3,
  activeGuards: 2,
  dailyHelpCount: 5,
  societyQrPayload: 'OPENGATE:SOCIETY:v1:demo',
  societyName: 'Demo',
  societyCode: 'OPENGATE1',
}

const structurePlan = {
  wings: ['A'],
  startFloor: 0,
  endFloor: 2,
  flatsPerFloor: 4,
  pattern: 'FLOOR_UNIT' as const,
}

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

describe('OnboardingService', () => {
  it('parses society info from the public endpoint', async () => {
    const http: IHttpClient = {
      request: vi.fn().mockResolvedValue({ status: 200, data: societyInfo }),
    }
    const info = await new OnboardingService(http).getSocietyInfo()
    expect(info.isBootstrapped).toBe(true)
    expect(info.societyCode).toBe('OPENGATE1')
  })

  it('parses readiness metrics', async () => {
    const http: IHttpClient = {
      request: vi.fn().mockResolvedValue({ status: 200, data: readiness }),
    }
    const row = await new OnboardingService(http).getReadiness()
    expect(row.activatedFlats).toBe(40)
    expect(row.societyQrPayload).toContain('OPENGATE:SOCIETY')
  })

  it('dry-runs structure preview then commit', async () => {
    const preview = {
      totalCount: 12,
      newCount: 12,
      existingCount: 0,
      sampleFlats: [{ wing: 'A', flatNumber: '101' }],
    }
    const http: IHttpClient = {
      request: vi
        .fn()
        .mockResolvedValueOnce({ status: 201, data: preview })
        .mockResolvedValueOnce({
          status: 201,
          data: { createdCount: 12, skippedCount: 0 },
        }),
    }
    const svc = new OnboardingService(http)
    const dry = await svc.previewStructure(structurePlan)
    expect(dry.newCount).toBe(12)
    const committed = await svc.commitStructure(structurePlan)
    expect(committed.createdCount).toBe(12)
  })

  it('bulk-approves pending registration requests', async () => {
    const http: IHttpClient = {
      request: vi.fn().mockResolvedValue({
        status: 201,
        data: { approvedCount: 2 },
      }),
    }
    const out = await new OnboardingService(http).bulkApproveRequests([
      '11111111-1111-4111-8111-111111111111',
      '22222222-2222-4222-8222-222222222222',
    ])
    expect(out.approvedCount).toBe(2)
  })

  it('surfaces a non-empty 409 from bootstrap', async () => {
    const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(
      jsonResponse(409, {
        code: 'ALREADY_BOOTSTRAPPED',
        message: 'Society already bootstrapped',
      }),
    )
    const api = new ApiClient({ baseUrl: 'https://api.test', fetchFn })
    await expect(
      api.request({
        path: '/api/v1/onboarding/bootstrap',
        method: 'POST',
        body: { societyCode: 'DUP' },
      }),
    ).rejects.toBeInstanceOf(ApiError)
    await expect(
      new OnboardingService(api).bootstrap({
        societyName: 'X',
        societyCode: 'DUPTEST1',
        publicBaseUrl: 'https://x.test',
        gateNames: ['Main Gate'],
        chairman: {
          displayName: 'Chair',
          phone: '9000000000',
          password: 'Secret123!',
        },
      }),
    ).rejects.toSatisfy((err: unknown) => {
      const msg = getApiErrorMessage(err)
      return typeof msg === 'string' && msg.length > 0
    })
  })

  it('surfaces 400 validation errors from structure preview', async () => {
    const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(
      jsonResponse(400, {
        message: ['flatsPerFloor must not be greater than 20'],
      }),
    )
    const api = new ApiClient({ baseUrl: 'https://api.test', fetchFn })
    await expect(
      new OnboardingService(api).previewStructure({
        ...structurePlan,
        flatsPerFloor: 99,
      }),
    ).rejects.toSatisfy((err: unknown) => getApiErrorMessage(err).length > 0)
  })
})
