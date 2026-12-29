import { useCallback, useMemo, useState } from 'react'
import type { GateEntry } from '@src/core/api/gateSchemas'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useVisibilityPoll } from '@src/app/hooks/useVisibilityPoll'
import { useAppServices } from '@src/app/services/useAppServices'
import { sortPendingGateAlerts } from '@src/features/resident/pendingGateAlertSort'

type Args = {
  active: boolean
  onPendingCount: (n: number) => void
  onToast: () => void
  onCountsRefresh: () => void
}

export function usePendingGateSpotlightState({
  active,
  onPendingCount,
  onToast,
  onCountsRefresh,
}: Args) {
  const { gate } = useAppServices()
  const [raw, setRaw] = useState<GateEntry[]>([])
  const [index, setIndex] = useState(0)
  const [decisionError, setDecisionError] = useState<string | null>(null)
  const [failedId, setFailedId] = useState<string | null>(null)
  const [deciding, setDeciding] = useState<{
    id: string
    status: 'APPROVED' | 'DENIED' | 'LEAVE_AT_GATE'
  } | null>(null)

  const pending = useMemo(() => sortPendingGateAlerts(raw), [raw])
  const viewIndex =
    pending.length === 0 ? 0 : Math.min(index, pending.length - 1)
  const entry = pending[viewIndex] ?? null

  const refresh = useCallback(async () => {
    if (!active) return
    try {
      const items = await gate.listPending()
      setRaw(items)
      onPendingCount(items.length)
    } catch {
      /* errors surface on Gate alerts tab */
    }
  }, [active, gate, onPendingCount])

  useVisibilityPoll(active, 5000, refresh)

  const decide = async (
    id: string,
    status: 'APPROVED' | 'DENIED' | 'LEAVE_AT_GATE',
  ) => {
    setDecisionError(null)
    setFailedId(null)
    setDeciding({ id, status })
    try {
      await gate.decide(id, { status })
      const next = raw.filter((e) => e.id !== id)
      setRaw(next)
      onPendingCount(next.length)
      onToast()
      onCountsRefresh()
    } catch (err: unknown) {
      setFailedId(id)
      setDecisionError(getApiErrorMessage(err))
    } finally {
      setDeciding(null)
    }
  }

  const clearError = useCallback(() => {
    setDecisionError(null)
    setFailedId(null)
  }, [])

  return {
    pending,
    entry,
    index: viewIndex,
    setIndex,
    deciding,
    decisionError,
    failedId,
    clearError,
    decide,
  }
}
