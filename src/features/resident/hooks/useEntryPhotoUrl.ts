import { useEffect, useState } from 'react'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useAppServices } from '@src/app/services/useAppServices'

export function useEntryPhotoUrl(
  entryId: string | undefined,
  enabled: boolean,
  attempt = 0,
) {
  const { gate } = useAppServices()
  const [url, setUrl] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const loading = Boolean(enabled && entryId && !url && !error)

  useEffect(() => {
    if (!enabled || !entryId) return
    let live = true
    let revoke: (() => void) | undefined
    void (async () => {
      try {
        const handle = await gate.getEntryPhotoBlobUrl(entryId)
        if (!live) {
          handle.revoke()
          return
        }
        revoke = handle.revoke
        setError(null)
        setUrl(handle.url)
      } catch (err: unknown) {
        if (live) setError(getApiErrorMessage(err))
      }
    })()
    return () => {
      live = false
      revoke?.()
    }
  }, [enabled, entryId, gate, attempt])

  return { url, loading, error }
}
