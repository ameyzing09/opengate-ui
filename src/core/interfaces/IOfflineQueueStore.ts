export type OfflineQueueStatus = 'idle' | 'flushing' | 'error'

export type QueuedRequest = {
  idempotencyKey: string
  path: string
  method: string
  body: unknown
  createdAt: number
}

export type OfflineQueueObserver = (snapshot: {
  status: OfflineQueueStatus
  depth: number
}) => void

export interface IOfflineQueueStore {
  enqueue(
    item: Omit<QueuedRequest, 'idempotencyKey' | 'createdAt'> & {
      idempotencyKey?: string
    },
  ): Promise<string>
  flush(handler: (item: QueuedRequest) => Promise<void>): Promise<void>
  removeMany(idempotencyKeys: string[]): Promise<void>
  setFlushStatus(status: 'idle' | 'error'): Promise<void>
  peek(): Promise<QueuedRequest[]>
  subscribe(observer: OfflineQueueObserver): () => void
}
