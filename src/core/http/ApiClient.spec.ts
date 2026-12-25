import { describe, expect, it, vi } from 'vitest'
import { ApiClient, ApiError } from '@src/core/http/ApiClient'

describe('ApiClient', () => {
  it('attaches bearer token and parses JSON responses', async () => {
    const fetchFn = vi
      .fn<typeof fetch>()
      .mockResolvedValue(
        new Response(JSON.stringify({ ok: true }), { status: 200 }),
      )
    const client = new ApiClient({
      baseUrl: 'https://api.example',
      fetchFn,
      getAccessToken: async () => 'token-abc',
    })

    const result = await client.request<{ ok: boolean }>({
      path: '/health',
      method: 'GET',
    })

    expect(result.data.ok).toBe(true)
    expect(fetchFn).toHaveBeenCalledWith(
      'https://api.example/health',
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: 'Bearer token-abc' }),
      }),
    )
  })

  it('throws ApiError for non-2xx responses', async () => {
    const fetchFn = vi
      .fn<typeof fetch>()
      .mockResolvedValue(
        new Response('nope', { status: 403, statusText: 'Forbidden' }),
      )
    const client = new ApiClient({ baseUrl: 'https://api.example', fetchFn })

    await expect(client.request({ path: '/gate' })).rejects.toBeInstanceOf(
      ApiError,
    )
  })

  it('uses API message body on errors', async () => {
    const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(JSON.stringify({ message: 'Invalid credentials' }), {
        status: 401,
        statusText: 'Unauthorized',
      }),
    )
    const client = new ApiClient({ baseUrl: 'https://api.example', fetchFn })
    await expect(client.request({ path: '/auth/login' })).rejects.toMatchObject({
      message: 'Invalid credentials',
    })
  })
})
