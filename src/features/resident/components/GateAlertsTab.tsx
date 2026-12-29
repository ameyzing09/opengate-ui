import { AnimatePresence, motion } from 'motion/react'
import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { listStagger, listStaggerItem } from '@src/design-system/motion'
import type { GateEntry } from '@src/core/api/gateSchemas'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useVisibilityPoll } from '@src/app/hooks/useVisibilityPoll'
import { useAppServices } from '@src/app/services/useAppServices'
import { PendingAlertCard } from '@src/features/resident/components/PendingAlertCard'
import { InlineAlert } from '@src/features/shared/InlineAlert'
import { SkeletonList } from '@src/design-system/primitives/Skeleton'

type GateAlertsTabProps = {
  active: boolean
  onPendingCount: (n: number) => void
  onToast: () => void
}

export function GateAlertsTab({
  active,
  onPendingCount,
  onToast,
}: GateAlertsTabProps) {
  const { t } = useTranslation()
  const { gate } = useAppServices()
  const [pending, setPending] = useState<GateEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [decisionError, setDecisionError] = useState<string | null>(null)
  const [failedId, setFailedId] = useState<string | null>(null)
  const [deciding, setDeciding] = useState<{
    id: string
    status: 'APPROVED' | 'DENIED' | 'LEAVE_AT_GATE'
  } | null>(null)

  const refresh = useCallback(async () => {
    try {
      const items = await gate.listPending()
      setPending(items)
      onPendingCount(items.length)
      setError(null)
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [gate, onPendingCount])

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
      setPending((prev) => {
        const next = prev.filter((e) => e.id !== id)
        onPendingCount(next.length)
        return next
      })
      onToast()
    } catch (err: unknown) {
      setFailedId(id)
      setDecisionError(getApiErrorMessage(err))
    } finally {
      setDeciding(null)
    }
  }

  if (loading) return <SkeletonList variant="card" />
  if (error)
    return <InlineAlert message={error} onRetry={() => void refresh()} />

  return (
    <AlertsList
      pending={pending}
      emptyLabel={t('resident.alertsEmpty')}
      decisionError={decisionError}
      deciding={deciding}
      onDecision={(id, status) => void decide(id, status)}
      failedId={failedId}
      onRetryDecision={() => {
        setDecisionError(null)
        setFailedId(null)
      }}
    />
  )
}

function AlertsList({
  pending,
  emptyLabel,
  decisionError,
  failedId,
  deciding,
  onDecision,
  onRetryDecision,
}: {
  pending: GateEntry[]
  emptyLabel: string
  decisionError: string | null
  failedId: string | null
  deciding: {
    id: string
    status: 'APPROVED' | 'DENIED' | 'LEAVE_AT_GATE'
  } | null
  onDecision: (
    id: string,
    status: 'APPROVED' | 'DENIED' | 'LEAVE_AT_GATE',
  ) => void
  onRetryDecision: () => void
}) {
  return (
    <div className="flex flex-col gap-3">
      {pending.length === 0 ? (
        <p className="text-sm text-[var(--text-muted)]">{emptyLabel}</p>
      ) : (
        <motion.ul
          className="flex flex-col gap-3"
          variants={listStagger}
          initial="hidden"
          animate="show"
        >
          <AnimatePresence initial={false}>
            {pending.map((entry) => (
              <motion.li
                key={entry.id}
                variants={listStaggerItem}
                exit={{ opacity: 0, transform: 'translateX(16px)' }}
              >
                <PendingAlertCard
                  entry={entry}
                  busy={deciding?.id === entry.id}
                  approveLoading={
                    deciding?.id === entry.id && deciding.status === 'APPROVED'
                  }
                  denyLoading={
                    deciding?.id === entry.id && deciding.status === 'DENIED'
                  }
                  leaveLoading={
                    deciding?.id === entry.id &&
                    deciding.status === 'LEAVE_AT_GATE'
                  }
                  decisionError={failedId === entry.id ? decisionError : null}
                  onClearError={onRetryDecision}
                  onDecision={(status) => onDecision(entry.id, status)}
                />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      )}
    </div>
  )
}
