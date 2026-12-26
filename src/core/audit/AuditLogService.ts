import {
  auditLogSchema,
  paginatedSchema,
  type AuditLog,
} from '@src/core/api/communitySchemas'
import type { IHttpClient } from '@src/core/interfaces/IHttpClient'
import type { operations } from '@src/generated/api-types'

type ListQuery = NonNullable<
  operations['AuditLogsController_list']['parameters']['query']
>

const auditPageSchema = paginatedSchema(auditLogSchema)

export class AuditLogService {
  constructor(private readonly http: IHttpClient) {}

  async list(query: ListQuery = {}) {
    const qs = new URLSearchParams()
    if (query.page) qs.set('page', String(query.page))
    if (query.limit) qs.set('limit', String(query.limit))
    if (query.action) qs.set('action', query.action)
    if (query.actorRole) qs.set('actorRole', query.actorRole)
    if (query.from) qs.set('from', query.from)
    if (query.to) qs.set('to', query.to)
    const suffix = qs.size > 0 ? `?${qs}` : ''
    const { data } = await this.http.request<unknown>({
      path: `/api/v1/audit-logs${suffix}`,
      method: 'GET',
    })
    return auditPageSchema.parse(data) as {
      items: AuditLog[]
      page: number
      limit: number
      total: number
    }
  }
}
