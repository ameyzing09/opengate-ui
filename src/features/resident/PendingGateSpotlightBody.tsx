import { AnimatePresence, motion } from 'motion/react'
import type { GateEntry } from '@src/core/api/gateSchemas'
import { snappy } from '@src/design-system/motion'
import { PendingGateAlertCard } from '@src/features/resident/PendingGateAlertCard'

type SpotlightBodyProps = {
  entry: GateEntry | null
  urgent: boolean
  deciding: {
    id: string
    status: 'APPROVED' | 'DENIED' | 'LEAVE_AT_GATE'
  } | null
  decisionError: string | null
  onClearError: () => void
  onDecision: (status: 'APPROVED' | 'DENIED' | 'LEAVE_AT_GATE') => void
}

export function PendingGateSpotlightBody({
  entry,
  urgent,
  deciding,
  decisionError,
  onClearError,
  onDecision,
}: SpotlightBodyProps) {
  return (
    <div
      className={`mt-3 rounded-2xl px-2 py-3 ${
        urgent ? 'bg-[var(--badge-danger-bg)]' : 'bg-[var(--badge-accent-bg)]'
      }`}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        {entry ? (
          <motion.div
            key={entry.id}
            layout
            initial={{ opacity: 0, transform: 'translateX(12px)' }}
            animate={{ opacity: 1, transform: 'translateX(0px)' }}
            exit={{ opacity: 0, transform: 'translateX(-12px)' }}
            transition={snappy}
          >
            <PendingGateAlertCard
              entry={entry}
              busy={deciding?.id === entry.id}
              approveLoading={
                deciding?.id === entry.id && deciding.status === 'APPROVED'
              }
              denyLoading={
                deciding?.id === entry.id && deciding.status === 'DENIED'
              }
              leaveLoading={
                deciding?.id === entry.id && deciding.status === 'LEAVE_AT_GATE'
              }
              decisionError={decisionError}
              onClearError={onClearError}
              onDecision={onDecision}
            />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
