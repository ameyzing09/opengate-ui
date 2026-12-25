function messageFromBody(data: unknown): string | undefined {
  if (typeof data !== 'object' || data === null || !('message' in data)) {
    return undefined
  }
  const message = (data as { message: unknown }).message
  if (typeof message === 'string' && message.trim().length > 0) {
    return message
  }
  if (Array.isArray(message)) {
    const parts = message.filter((part): part is string => typeof part === 'string')
    if (parts.length > 0) return parts.join(', ')
  }
  return undefined
}

export function getApiErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message.trim()
  }
  if (error instanceof TypeError) {
    return 'Network error — check your connection and try again.'
  }
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message
  }
  return 'Something went wrong. Try again.'
}

export function resolveHttpErrorMessage(
  status: number,
  statusText: string,
  body: unknown,
): string {
  return (
    messageFromBody(body) ??
    (statusText.trim().length > 0 ? statusText : `Request failed (${status})`)
  )
}