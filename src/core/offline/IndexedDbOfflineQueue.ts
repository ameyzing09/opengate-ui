import Dexie, { type Table } from 'dexie'
import type {
  IOfflineQueueStore,
  OfflineQueueObserver,
  OfflineQueueStatus,
  QueuedRequest,
} from '@src/core/interfaces/IOfflineQueueStore'

class OfflineQueueDb extends Dexie {
  queue!: Table<QueuedRequest, string>

  constructor(dbName: string) {
    super(dbName)
    this.version(1).stores({
      queue: 'idempotencyKey, createdAt',
    })
  }
}

export class IndexedDbOfflineQueue implements IOfflineQueueStore {
  private readonly db: OfflineQueueDb
  private status: OfflineQueueStatus = 'idle'
  private readonly observers = new Set<OfflineQueueObserver>()
  private flushInFlight: Promise<void> | null = null

  constructor(dbName = 'opengate-offline-queue') {
    this.db = new OfflineQueueDb(dbName)
  }

  async enqueue(
    item: Omit<QueuedRequest, 'idempotencyKey' | 'createdAt'> & {
      idempotencyKey?: string
    },
  ): Promise<string> {
    const { idempotencyKey: keyHint, ...rest } = item
    const idempotencyKey = keyHint ?? crypto.randomUUID()
    const row: QueuedRequest = {
      ...rest,
      idempotencyKey,
      createdAt: Date.now(),
    }
    await this.db.queue.add(row)
    await this.publishDepth()
    return idempotencyKey
  }

  async peek(): Promise<QueuedRequest[]> {
    return this.db.queue.orderBy('createdAt').toArray()
  }

  async removeMany(idempotencyKeys: string[]): Promise<void> {
    if (idempotencyKeys.length === 0) return
    await this.db.queue.bulkDelete(idempotencyKeys)
    await this.publishDepth()
  }

  async setFlushStatus(status: 'idle' | 'error'): Promise<void> {
    await this.setStatus(status)
  }

  async flush(handler: (item: QueuedRequest) => Promise<void>): Promise<void> {
    if (this.flushInFlight) return this.flushInFlight
    this.flushInFlight = this.runFlush(handler).finally(() => {
      this.flushInFlight = null
    })
    return this.flushInFlight
  }

  subscribe(observer: OfflineQueueObserver): () => void {
    this.observers.add(observer)
    void this.publishDepth()
    return () => this.observers.delete(observer)
  }

  private async runFlush(
    handler: (item: QueuedRequest) => Promise<void>,
  ): Promise<void> {
    await this.setStatus('flushing')
    try {
      const rows = await this.peek()
      for (const row of rows) {
        await handler(row)
        await this.db.queue.delete(row.idempotencyKey)
        await this.publishDepth()
      }
    } catch (error) {
      await this.setStatus('error')
      throw error
    } finally {
      if (this.status === 'flushing') await this.setStatus('idle')
    }
  }

  private async setStatus(status: OfflineQueueStatus): Promise<void> {
    this.status = status
    await this.publishDepth()
  }

  private async publishDepth(): Promise<void> {
    const depth = await this.db.queue.count()
    const snapshot = { status: this.status, depth }
    this.observers.forEach((observer) => observer(snapshot))
  }
}
