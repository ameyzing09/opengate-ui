import { describe, expect, it } from 'vitest'
import { z } from 'zod'
import { ApiError } from '@src/core/http/ApiClient'
import {
  getApiErrorMessage,
  resolveHttpErrorMessage,
} from '@src/core/http/apiErrorMessage'

describe('apiErrorMessage', () => {
  it('reads Nest-style message from response body', () => {
    expect(
      resolveHttpErrorMessage(401, 'Unauthorized', {
        statusCode: 401,
        message: 'Invalid credentials',
      }),
    ).toBe('Invalid credentials')
  })

  it('joins validation message arrays', () => {
    expect(
      resolveHttpErrorMessage(400, 'Bad Request', {
        message: ['identifier must be an email', 'secret too short'],
      }),
    ).toBe('identifier must be an email, secret too short')
  })

  it('surfaces ApiError message for UI', () => {
    const error = new ApiError(503, 'Service unavailable')
    expect(getApiErrorMessage(error)).toBe('Service unavailable')
  })

  it('reads nginx HTML 502 bodies', () => {
    expect(
      resolveHttpErrorMessage(
        502,
        'Bad Gateway',
        '<html>502 Bad Gateway</html>',
      ),
    ).toBe('Bad gateway — the server is temporarily unavailable.')
  })

  it('maps fetch TypeError to network copy', () => {
    expect(getApiErrorMessage(new TypeError('Failed to fetch'))).toBe(
      'Network error — check your connection and try again.',
    )
  })

  it('never returns an empty string for ZodError or bare Error', () => {
    const zodFail = z.string().safeParse(1)
    if (zodFail.success) throw new Error('expected parse failure')
    const zodMsg = getApiErrorMessage(zodFail.error)
    expect(zodMsg.length).toBeGreaterThan(0)
    expect(getApiErrorMessage(new Error(''))).toBe(
      'Unexpected response from server.',
    )
    expect(getApiErrorMessage(null).length).toBeGreaterThan(0)
  })
})
