import { describe, expect, it, vi } from 'vitest'
import { HandoverService } from '@src/core/handover/HandoverService'
import type { IHttpClient } from '@src/core/interfaces/IHttpClient'

const doc = {
  id: 'd1',
  title: 'Bylaws',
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

describe('HandoverService', () => {
  it('parses documents from wrapped list', async () => {
    const http: IHttpClient = {
      request: vi.fn().mockResolvedValue({
        status: 200,
        data: { data: [doc] },
      }),
    }
    const rows = await new HandoverService(http).listDocuments({
      visibility: 'PUBLIC',
    })
    expect(rows[0]?.title).toBe('Bylaws')
  })
})
