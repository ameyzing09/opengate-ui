export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

export type HttpRequest = {
  path: string
  method?: HttpMethod
  body?: unknown
  formData?: FormData
  headers?: Record<string, string>
  responseType?: 'json' | 'blob'
}

export type HttpResponse<T> = {
  status: number
  data: T
}

export interface IHttpClient {
  request<T>(input: HttpRequest): Promise<HttpResponse<T>>
}
