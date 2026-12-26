import { AuditLogService } from '@src/core/audit/AuditLogService'
import { AuthSessionService } from '@src/core/auth/AuthSessionService'
import { ApiClient } from '@src/core/http/ApiClient'
import { FlatDirectoryCacheService } from '@src/core/gate/FlatDirectoryCacheService'
import { GateService } from '@src/core/gate/GateService'
import { GuestPassService } from '@src/core/gate/GuestPassService'
import { NoticesService } from '@src/core/notices/NoticesService'
import { IndexedDbOfflineQueue } from '@src/core/offline/IndexedDbOfflineQueue'
import { PollsService } from '@src/core/polls/PollsService'

const baseUrl = import.meta.env.VITE_API_BASE_URL ?? ''

export type AppServices = {
  auth: AuthSessionService
  flats: FlatDirectoryCacheService
  gate: GateService
  passes: GuestPassService
  notices: NoticesService
  polls: PollsService
  audit: AuditLogService
  queue: IndexedDbOfflineQueue
}

export function createAppServices(): AppServices {
  const holder: { auth?: AuthSessionService } = {}
  const api = new ApiClient({
    baseUrl,
    credentials: 'include',
    getAccessToken: async () =>
      (await holder.auth?.getTokens())?.accessToken ?? null,
    onRefreshToken: async () => holder.auth?.refreshAccessToken() ?? null,
  })
  const auth = new AuthSessionService(api)
  holder.auth = auth
  const queue = new IndexedDbOfflineQueue()
  const flats = new FlatDirectoryCacheService(api)
  const gate = new GateService(api, queue)
  const passes = new GuestPassService(api)
  const notices = new NoticesService(api)
  const polls = new PollsService(api)
  const audit = new AuditLogService(api)
  return { auth, flats, gate, passes, notices, polls, audit, queue }
}
