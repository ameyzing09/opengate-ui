import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { gpu, snappy } from '@src/design-system/motion'
import { PendingGateSpotlightBody } from '@src/features/resident/PendingGateSpotlightBody'
import { PendingGateSpotlightHeader } from '@src/features/resident/PendingGateSpotlightHeader'
import { usePendingGateSpotlightState } from '@src/features/resident/usePendingGateSpotlightState'

type Props = {
  active: boolean
  onPendingCount: (n: number) => void
  onToast: () => void
  onCountsRefresh: () => void
  onViewAll: () => void
}

export function PendingGateSpotlight(props: Props) {
  const { t } = useTranslation()
  const reduceMotion = useReducedMotion()
  const {
    pending,
    entry,
    index,
    setIndex,
    deciding,
    decisionError,
    failedId,
    clearError,
    decide,
  } = usePendingGateSpotlightState(props)

  const urgent = entry?.entryType === 'CHILD_EXIT'

  return (
    <AnimatePresence mode="popLayout">
      {pending.length > 0 ? (
        <motion.section
          key="spotlight"
          layout
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={snappy}
          role="region"
          aria-label={
            urgent
              ? t('resident.childSecurityAlert')
              : t('resident.actionNeededAtGate')
          }
          className={`relative overflow-hidden rounded-[var(--radius-card)] border bg-[var(--bg-surface)] p-3 [box-shadow:var(--shadow-card)] ${
            urgent
              ? 'border-[var(--badge-danger-border)]'
              : 'border-[color-mix(in_oklab,var(--accent)_22%,transparent)]'
          }`}
        >
          {!reduceMotion ? (
            <motion.span
              key={entry?.id ?? 'sheen'}
              aria-hidden
              className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-[var(--bg-shimmer)] to-transparent opacity-40 will-change-transform"
              initial={{ x: '-120%' }}
              animate={{ x: '220%' }}
              transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
              style={gpu.style}
            />
          ) : null}
          <PendingGateSpotlightHeader
            urgent={urgent}
            index={index}
            total={pending.length}
            onPrev={() => setIndex((i) => Math.max(0, i - 1))}
            onNext={() => setIndex((i) => Math.min(pending.length - 1, i + 1))}
            onViewAll={props.onViewAll}
          />
          <PendingGateSpotlightBody
            entry={entry}
            urgent={urgent}
            deciding={deciding}
            decisionError={failedId === entry?.id ? decisionError : null}
            onClearError={clearError}
            onDecision={(status) => entry && void decide(entry.id, status)}
          />
        </motion.section>
      ) : null}
    </AnimatePresence>
  )
}
