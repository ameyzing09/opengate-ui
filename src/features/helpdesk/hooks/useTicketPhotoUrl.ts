import { useEffect, useState } from 'react'
import type { HelpdeskPhotoKind } from '@src/core/api/helpdeskSchemas'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useAppServices } from '@src/app/services/useAppServices'

export function useTicketPhotoUrl(
  ticketId: string,
  kind: HelpdeskPhotoKind,
  enabled: boolean,
  attempt: number,
) {
  const { helpdesk } = useAppServices()
  const [url, setUrl] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const loading = Boolean(enabled && !url && !error)

  useEffect(() => {
    if (!enabled) return
    let active = true
    let revoke: (() => void) | undefined
    void (async () => {
      try {
        const photo = await helpdesk.getTicketPhotoUrl(ticketId, kind)
        revoke = photo.revoke
        if (active) {
          setError(null)
          setUrl(photo.url)
        }
      } catch (err: unknown) {
        if (active) setError(getApiErrorMessage(err))
      }
    })()
    return () => {
      active = false
      revoke?.()
    }
  }, [attempt, enabled, helpdesk, kind, ticketId])

  return { url, loading, error }
}
