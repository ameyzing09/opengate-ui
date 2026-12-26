import { syncBatchResponseSchema } from '@src/core/api/communitySchemas'
import {
  gateEntrySchema,
  gatePendingListResponseSchema,
  type GateEntry,
} from '@src/core/api/gateSchemas'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import type { IHttpClient } from '@src/core/interfaces/IHttpClient'
import type { IOfflineQueueStore } from '@src/core/interfaces/IOfflineQueueStore'
import { photoUploadResponseSchema } from '@src/core/api/vehicleSchemas'
import type { components } from '@src/generated/api-types'

type CreateGateEntryDto = components['schemas']['CreateGateEntryDto']
type GateEntryDecisionDto = components['schemas']['GateEntryDecisionDto']
type VerifyGuestPassDto = components['schemas']['VerifyGuestPassDto']

export type CreateEntryResult =
  | { mode: 'online'; entry: GateEntry }
  | { mode: 'queued'; entry: GateEntry; idempotencyKey: string }

export type FlushQueueResult = { ok: true } | { ok: false; message: string }

export type EntryPhotoUrl = { url: string; revoke: () => void }

export class GateService {
  private onlineListenerBound = false
  private readonly photoUrlByEntry = new Map<string, string>()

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

  async uploadVisitorPhoto(blob: Blob): Promise<string> {
    const formData = new FormData()
    formData.append('file', blob, 'visitor.jpg')
    const { data } = await this.http.request<unknown>({
      path: '/api/v1/gate/photos',
      method: 'POST',
      formData,
    })
    return photoUploadResponseSchema.parse(data).photoObjectKey
  }

  async getEntryPhotoBlobUrl(entryId: string): Promise<EntryPhotoUrl> {
    const cached = this.photoUrlByEntry.get(entryId)
    if (cached) {
      return {
        url: cached,
        revoke: () => this.revokeEntryPhoto(entryId),
      }
    }
    const { data: blob } = await this.http.request<Blob>({
      path: `/api/v1/gate/entries/${entryId}/photo`,
      method: 'GET',
      responseType: 'blob',
    })
    const url = URL.createObjectURL(blob)
    this.photoUrlByEntry.set(entryId, url)
    return { url, revoke: () => this.revokeEntryPhoto(entryId) }
  }

  revokeEntryPhoto(entryId: string): void {
    const url = this.photoUrlByEntry.get(entryId)
    if (url) {
      URL.revokeObjectURL(url)
      this.photoUrlByEntry.delete(entryId)
    }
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

  async flushOfflineQueue(): Promise<FlushQueueResult> {
    const rows = await this.queue.peek()
    const entryRows = rows.filter(
      (row) =>
        row.path === '/api/v1/gate/entries' &&
        row.method.toUpperCase() === 'POST',
    )
    if (entryRows.length === 0) {
      await this.queue.setFlushStatus('idle')
      return { ok: true }
    }
    const entries = entryRows.map((row) => row.body as CreateGateEntryDto)
    try {
      const { data } = await this.http.request<unknown>({
        path: '/api/v1/gate/entries/sync-batch',
        method: 'POST',
        body: { entries },
      })
      const batch = syncBatchResponseSchema.parse(data)
      const clearedKeys = new Set(
        [...batch.synced, ...batch.alreadyExisted].map(
          (e) => e.clientIdempotencyKey,
        ),
      )
      const removeKeys = entryRows
        .filter((row) =>
          clearedKeys.has(
            (row.body as CreateGateEntryDto).clientIdempotencyKey,
          ),
        )
        .map((row) => row.idempotencyKey)
      await this.queue.removeMany(removeKeys)
      if (batch.failed.length > 0) {
        await this.queue.setFlushStatus('error')
        return {
          ok: false,
          message: `Sync failed for ${batch.failed.length} queued entries.`,
        }
      }
      await this.queue.setFlushStatus('idle')
      return { ok: true }
    } catch (error: unknown) {
      await this.queue.setFlushStatus('error')
      return { ok: false, message: getApiErrorMessage(error) }
    }
  }

  async listQueuedGateEntries(): Promise<GateEntry[]> {
    const rows = await this.queue.peek()
    return rows
      .filter(
        (row) =>
          row.path === '/api/v1/gate/entries' &&
          row.method.toUpperCase() === 'POST',
      )
      .map((row) => {
        const dto = row.body as CreateGateEntryDto
        return buildQueuedEntry(dto, dto.flatId)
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
    hasPhoto: Boolean(dto.photoObjectKey),
    isOfflineCaptured: true,
    clientCapturedAt: dto.clientCapturedAt,
    createdAt: now,
  }
}
