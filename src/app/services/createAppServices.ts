import { AuditLogService } from '@src/core/audit/AuditLogService'
import { AuthSessionService } from '@src/core/auth/AuthSessionService'
import { ApiClient } from '@src/core/http/ApiClient'
import { FlatDirectoryCacheService } from '@src/core/gate/FlatDirectoryCacheService'
import { DailyHelpService } from '@src/core/daily-help/DailyHelpService'
import { GateService } from '@src/core/gate/GateService'
import { VehicleService } from '@src/core/vehicles/VehicleService'
import { GuestPassService } from '@src/core/gate/GuestPassService'
import { NoticesService } from '@src/core/notices/NoticesService'
import { IndexedDbOfflineQueue } from '@src/core/offline/IndexedDbOfflineQueue'
import { PollsService } from '@src/core/polls/PollsService'
import { HelpdeskService } from '@src/core/helpdesk/HelpdeskService'
import { AmenityService } from '@src/core/amenities/AmenityService'
import { DirectoryService } from '@src/core/directory/DirectoryService'
import { KycService } from '@src/core/kyc/KycService'
import { HandoverService } from '@src/core/handover/HandoverService'
import { LedgerService } from '@src/core/ledger/LedgerService'
import { VendorService } from '@src/core/vendors/VendorService'
import { OnboardingService } from '@src/core/onboarding/OnboardingService'

const baseUrl = import.meta.env.VITE_API_BASE_URL ?? ''

export type AppServices = {
  auth: AuthSessionService
  flats: FlatDirectoryCacheService
  gate: GateService
  dailyHelp: DailyHelpService
  vehicles: VehicleService
  passes: GuestPassService
  notices: NoticesService
  polls: PollsService
  audit: AuditLogService
  helpdesk: HelpdeskService
  amenities: AmenityService
  directory: DirectoryService
  kyc: KycService
  ledger: LedgerService
  handover: HandoverService
  vendors: VendorService
  onboarding: OnboardingService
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
  const dailyHelp = new DailyHelpService(api)
  const vehicles = new VehicleService(api)
  const passes = new GuestPassService(api)
  const notices = new NoticesService(api)
  const polls = new PollsService(api)
  const audit = new AuditLogService(api)
  const helpdesk = new HelpdeskService(api)
  const amenities = new AmenityService(api)
  const directory = new DirectoryService(api)
  const kyc = new KycService(api)
  const ledger = new LedgerService(api)
  const handover = new HandoverService(api)
  const vendors = new VendorService(api)
  const onboarding = new OnboardingService(api)
  return {
    auth,
    flats,
    gate,
    dailyHelp,
    vehicles,
    passes,
    notices,
    polls,
    audit,
    helpdesk,
    amenities,
    directory,
    kyc,
    ledger,
    handover,
    vendors,
    onboarding,
    queue,
  }
}
