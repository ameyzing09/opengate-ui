import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiClient } from '@src/core/http/ApiClient'
import { AuthSessionService } from '@src/core/auth/AuthSessionService'

describe('AuthSessionService', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('stores tokens and profile after login', async () => {
    const fetchFn = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ accessToken: 'at', expiresIn: 3600 }), {
          status: 200,
        }),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            id: 'u1',
            displayName: 'Guard',
            role: 'GUARD',
            flatId: null,
            preferredLocale: 'en',
          }),
          { status: 200 },
        ),
      )
    const api = new ApiClient({ baseUrl: 'https://api.test', fetchFn })
    const auth = new AuthSessionService(api)
    const profile = await auth.login({
      identifier: 'guard@test',
      secret: 'pin',
    })
    expect(profile.role).toBe('GUARD')
    expect(auth.getRole()).toBe('GUARD')
    const tokens = await auth.getTokens()
    expect(tokens?.accessToken).toBe('at')
  })

  it('propagates login 401 without refresh and preserves API message', async () => {
    const onRefreshToken = vi.fn<() => Promise<string | null>>()
    const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(JSON.stringify({ message: 'Invalid credentials' }), {
        status: 401,
        statusText: 'Unauthorized',
      }),
    )
    const api = new ApiClient({
      baseUrl: 'https://api.test',
      fetchFn,
      onRefreshToken,
    })
    const auth = new AuthSessionService(api)
    await expect(
      auth.login({ identifier: 'user@test', secret: 'wrong' }),
    ).rejects.toMatchObject({ message: 'Invalid credentials' })
    expect(onRefreshToken).not.toHaveBeenCalled()
    expect(await auth.getTokens()).toBeNull()
  })

  it('propagates clean message for non-JSON login failure', async () => {
    const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(
      new Response('<html>502</html>', {
        status: 502,
        statusText: 'Bad Gateway',
      }),
    )
    const api = new ApiClient({ baseUrl: 'https://api.test', fetchFn })
    const auth = new AuthSessionService(api)
    await expect(
      auth.login({ identifier: 'user@test', secret: 'x' }),
    ).rejects.toMatchObject({
      message: 'Bad gateway — the server is temporarily unavailable.',
    })
  })
})
