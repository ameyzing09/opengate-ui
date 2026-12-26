import { useCallback, useMemo, useState } from 'react'
import type { GateEntry } from '@src/core/api/gateSchemas'
import { mergeGateEntries } from '@src/core/gate/mergeGateEntries'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useVisibilityPoll } from '@src/app/hooks/useVisibilityPoll'
import { useAppServices } from '@src/app/services/useAppServices'

export function useGateFeed(active: boolean) {
  const { gate } = useAppServices()
  const [remote, setRemote] = useState<GateEntry[]>([])
  const [extras, setExtras] = useState<GateEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    try {
      const [pending, queued] = await Promise.all([
        gate.listPending(),
        gate.listQueuedGateEntries(),
      ])
      setRemote(mergeGateEntries(pending, queued))
      setError(null)
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [gate])

  useVisibilityPoll(active, 5000, refresh)

  const entries = useMemo(
    () => mergeGateEntries(remote, extras),
    [remote, extras],
  )

  const prepend = (entry: GateEntry) => {
    setExtras((prev) => mergeGateEntries([entry], prev))
  }

  return { entries, loading, error, refresh, prepend }
}
