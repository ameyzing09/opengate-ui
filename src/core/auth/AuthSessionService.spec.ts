import { describe, expect, it, vi } from 'vitest'
import { ApiClient } from '@src/core/http/ApiClient'
import { AuthSessionService } from '@src/core/auth/AuthSessionService'

describe('AuthSessionService', () => {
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
})
