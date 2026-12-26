import { useCallback, useEffect, useState } from 'react'
import type {
  IOfflineQueueStore,
  OfflineQueueStatus,
  QueuedRequest,
} from '@src/core/interfaces/IOfflineQueueStore'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'

export function useOfflineQueueItems(queue: IOfflineQueueStore) {
  const [items, setItems] = useState<QueuedRequest[]>([])
  const [status, setStatus] = useState<OfflineQueueStatus>('idle')
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  const applyPeek = useCallback((rows: QueuedRequest[]) => {
    setItems(rows)
    setLoadError(null)
  }, [])

  const peekWithError = useCallback(async () => {
    try {
      applyPeek(await queue.peek())
    } catch (err: unknown) {
      setLoadError(getApiErrorMessage(err))
    }
  }, [applyPeek, queue])

  const reload = useCallback(async () => {
    setLoading(true)
    setLoadError(null)
    await peekWithError()
    setLoading(false)
  }, [peekWithError])

  useEffect(() => {
    let active = true
    void (async () => {
      await peekWithError()
      if (active) setLoading(false)
    })()
    return () => {
      active = false
    }
  }, [peekWithError])

  useEffect(() => {
    return queue.subscribe((snap) => {
      setStatus(snap.status)
      void peekWithError()
    })
  }, [peekWithError, queue])

  return { items, status, loading, loadError, reload }
}
