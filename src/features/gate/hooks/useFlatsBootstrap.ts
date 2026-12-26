import { useCallback, useEffect, useState } from 'react'
import type { FlatDirectoryCacheService } from '@src/core/gate/FlatDirectoryCacheService'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'

export function useFlatsBootstrap(flats: FlatDirectoryCacheService) {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const sync = useCallback(async () => {
    await flats.syncFromNetwork()
    setError(null)
  }, [flats])

  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      await sync()
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [sync])

  useEffect(() => {
    let cancelled = false
    void (async () => {
      try {
        await sync()
      } catch (err: unknown) {
        if (!cancelled) setError(getApiErrorMessage(err))
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [sync])

  return { loading, error, refresh }
}
