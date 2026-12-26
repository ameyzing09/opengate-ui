import type {
  HttpRequest,
  HttpResponse,
  IHttpClient,
} from '@src/core/interfaces/IHttpClient'
import { resolveHttpErrorMessage } from '@src/core/http/apiErrorMessage'

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly body?: unknown,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

export type TokenRefreshHook = () => Promise<string | null>

export function isAuthRefreshExemptPath(path: string): boolean {
  const normalized = path.replace(/\?.*$/, '')
  return (
    normalized.endsWith('/auth/login') || normalized.endsWith('/auth/refresh')
  )
}

type ApiClientOptions = {
  baseUrl: string
  fetchFn?: typeof fetch
  credentials?: RequestCredentials
  getAccessToken?: () => Promise<string | null>
  onRefreshToken?: TokenRefreshHook
}

export class ApiClient implements IHttpClient {
  private readonly baseUrl: string
  private readonly fetchFn: typeof fetch
  private readonly credentials?: RequestCredentials
  private readonly getAccessToken?: () => Promise<string | null>
  private readonly onRefreshToken?: TokenRefreshHook

  constructor(options: ApiClientOptions) {
    this.baseUrl = options.baseUrl.replace(/\/$/, '')
    this.fetchFn = options.fetchFn ?? fetch.bind(globalThis)
    this.credentials = options.credentials
    this.getAccessToken = options.getAccessToken
    this.onRefreshToken = options.onRefreshToken
  }

  async request<T>(input: HttpRequest): Promise<HttpResponse<T>> {
    return this.execute<T>(input, false)
  }

  private async execute<T>(
    input: HttpRequest,
    retried: boolean,
  ): Promise<HttpResponse<T>> {
    const blobResponse = input.responseType === 'blob'
    const headers: Record<string, string> = {
      Accept: blobResponse ? 'image/*' : 'application/json',
      ...input.headers,
    }
    if (input.body !== undefined) {
      headers['Content-Type'] = 'application/json'
    }
    const token = await this.getAccessToken?.()
    if (token) headers.Authorization = `Bearer ${token}`

    const fetchBody =
      input.formData ??
      (input.body === undefined ? undefined : JSON.stringify(input.body))

    const response = await this.fetchFn(`${this.baseUrl}${input.path}`, {
      method: input.method ?? 'GET',
      headers,
      credentials: this.credentials,
      body: fetchBody,
    })

    if (
      response.status === 401 &&
      !retried &&
      this.onRefreshToken &&
      !isAuthRefreshExemptPath(input.path)
    ) {
      const refreshed = await this.onRefreshToken()
      if (refreshed) return this.execute<T>(input, true)
    }

    if (blobResponse) {
      if (!response.ok) {
        const text = await response.text()
        let errBody: unknown = text
        try {
          errBody = JSON.parse(text)
        } catch {
          /* keep text */
        }
        throw new ApiError(
          response.status,
          resolveHttpErrorMessage(
            response.status,
            response.statusText,
            errBody,
          ),
          errBody,
        )
      }
      const blob = await response.blob()
      return { status: response.status, data: blob as T }
    }

    const text = await response.text()
    let data: T = undefined as T
    if (text) {
      try {
        data = JSON.parse(text) as T
      } catch {
        data = text as T
      }
    }
    if (!response.ok) {
      throw new ApiError(
        response.status,
        resolveHttpErrorMessage(response.status, response.statusText, data),
        data,
      )
    }
    return { status: response.status, data }
  }
}
