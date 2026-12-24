export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

export type HttpRequest = {
  path: string
  method?: HttpMethod
  body?: unknown
  headers?: Record<string, string>
}

export type HttpResponse<T> = {
  status: number
  data: T
}

export interface IHttpClient {
  request<T>(input: HttpRequest): Promise<HttpResponse<T>>
}
