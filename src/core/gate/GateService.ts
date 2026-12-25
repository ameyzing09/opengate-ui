import {
  gateEntrySchema,
  gatePendingListResponseSchema,
  type GateEntry,
} from '@src/core/api/gateSchemas'
import type { IHttpClient } from '@src/core/interfaces/IHttpClient'
import type { IOfflineQueueStore } from '@src/core/interfaces/IOfflineQueueStore'
import type { components } from '@src/generated/api-types'

type CreateGateEntryDto = components['schemas']['CreateGateEntryDto']
type GateEntryDecisionDto = components['schemas']['GateEntryDecisionDto']
type VerifyGuestPassDto = components['schemas']['VerifyGuestPassDto']

export type CreateEntryResult =
  | { mode: 'online'; entry: GateEntry }
  | { mode: 'queued'; entry: GateEntry; idempotencyKey: string }

export class GateService {
  private onlineListenerBound = false

  constructor(
    private readonly http: IHttpClient,
    private readonly queue: IOfflineQueueStore,
  ) {}

  watchOnlineFlush(): () => void {
    if (this.onlineListenerBound || typeof window === 'undefined') {
      return () => undefined
    }
    this.onlineListenerBound = true
    const onOnline = () => {
      void this.flushOfflineQueue()
    }
    window.addEventListener('online', onOnline)
    return () => window.removeEventListener('online', onOnline)
  }

  async listPending(): Promise<GateEntry[]> {
    const { data } = await this.http.request<unknown>({
      path: '/api/v1/gate/entries/pending',
      method: 'GET',
    })
    return gatePendingListResponseSchema.parse(data).data
  }

  async createEntry(
    input: Omit<
      CreateGateEntryDto,
      'clientIdempotencyKey' | 'isOfflineCaptured'
    > & { flatNumber?: string },
  ): Promise<CreateEntryResult> {
    const { flatNumber, ...fields } = input
    const clientIdempotencyKey = crypto.randomUUID()
    const dto: CreateGateEntryDto = {
      ...fields,
      clientIdempotencyKey,
      isOfflineCaptured: !navigator.onLine,
    }
    const label = flatNumber ?? fields.flatId
    if (!navigator.onLine) {
      return this.queueEntry(dto, label)
    }
    try {
      const { data } = await this.http.request<unknown>({
        path: '/api/v1/gate/entries',
        method: 'POST',
        body: dto,
      })
      return { mode: 'online', entry: gateEntrySchema.parse(data) }
    } catch {
      return this.queueEntry({ ...dto, isOfflineCaptured: true }, label)
    }
  }

  async verifyPass(body: VerifyGuestPassDto): Promise<GateEntry> {
    const { data } = await this.http.request<unknown>({
      path: '/api/v1/gate/passes/verify',
      method: 'POST',
      body,
    })
    return gateEntrySchema.parse(data)
  }

  async decide(
    entryId: string,
    body: GateEntryDecisionDto,
  ): Promise<GateEntry> {
    const { data } = await this.http.request<unknown>({
      path: `/api/v1/gate/entries/${entryId}/decision`,
      method: 'PATCH',
      body,
    })
    return gateEntrySchema.parse(data)
  }

  async flushOfflineQueue(): Promise<void> {
    await this.queue.flush(async (item) => {
      await this.http.request({
        path: item.path,
        method: item.method as 'POST',
        body: item.body,
      })
    })
  }

  private async queueEntry(
    dto: CreateGateEntryDto,
    flatNumber: string,
  ): Promise<CreateEntryResult> {
    await this.queue.enqueue({
      idempotencyKey: dto.clientIdempotencyKey,
      path: '/api/v1/gate/entries',
      method: 'POST',
      body: dto,
    })
    return {
      mode: 'queued',
      idempotencyKey: dto.clientIdempotencyKey,
      entry: buildQueuedEntry(dto, flatNumber),
    }
  }
}

export function buildQueuedEntry(
  dto: CreateGateEntryDto,
  flatNumber: string,
): GateEntry {
  const now = new Date().toISOString()
  return {
    id: dto.clientIdempotencyKey,
    clientIdempotencyKey: dto.clientIdempotencyKey,
    flatId: dto.flatId,
    flatNumber,
    entryType: dto.entryType,
    status: 'PENDING',
    visitorName: dto.visitorName,
    deliveryPartner: dto.deliveryPartner,
    vehicleNumber: dto.vehicleNumber,
    note: dto.note,
    isHighPriority: dto.entryType === 'CHILD_EXIT',
    isOfflineCaptured: true,
    clientCapturedAt: dto.clientCapturedAt,
    createdAt: now,
  }
}
