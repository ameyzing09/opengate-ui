import { ZodError } from 'zod'

const UNEXPECTED_RESPONSE = 'Unexpected response from server.'

function messageFromBody(data: unknown): string | undefined {
  if (typeof data !== 'object' || data === null || !('message' in data)) {
    return undefined
  }
  const message = (data as { message: unknown }).message
  if (typeof message === 'string' && message.trim().length > 0) {
    return message
  }
  if (Array.isArray(message)) {
    const parts = message.filter(
      (part): part is string => typeof part === 'string',
    )
    if (parts.length > 0) return parts.join(', ')
  }
  return undefined
}

export function getApiErrorMessage(error: unknown): string {
  if (error instanceof ZodError) {
    const summary = error.message.trim()
    return summary.length > 0 ? summary : UNEXPECTED_RESPONSE
  }
  if (error instanceof TypeError) {
    return 'Network error — check your connection and try again.'
  }
  if (error instanceof Error) {
    const trimmed = error.message.trim()
    return trimmed.length > 0 ? trimmed : UNEXPECTED_RESPONSE
  }
  return UNEXPECTED_RESPONSE
}

function messageFromNonJsonBody(
  status: number,
  body: unknown,
): string | undefined {
  if (typeof body !== 'string') return undefined
  const trimmed = body.trim()
  if (trimmed.length === 0) return undefined
  if (trimmed.startsWith('<')) {
    if (status === 502)
      return 'Bad gateway — the server is temporarily unavailable.'
    if (status === 504)
      return 'Gateway timeout — the server took too long to respond.'
    if (status >= 500) return `Server error (${status}) — try again shortly.`
    return `Request failed (${status}).`
  }
  if (trimmed.length <= 240) return trimmed
  return undefined
}

export function resolveHttpErrorMessage(
  status: number,
  statusText: string,
  body: unknown,
): string {
  return (
    messageFromBody(body) ??
    messageFromNonJsonBody(status, body) ??
    (statusText.trim().length > 0 ? statusText : `Request failed (${status})`)
  )
}
