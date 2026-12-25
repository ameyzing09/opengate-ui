import { AnimatePresence, motion } from 'motion/react'
import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { listStagger, listStaggerItem } from '@src/design-system/motion'
import type { GateEntry } from '@src/core/api/gateSchemas'
import { useVisibilityPoll } from '@src/app/hooks/useVisibilityPoll'
import { useAppServices } from '@src/app/services/useAppServices'
import { PendingAlertCard } from '@src/features/resident/components/PendingAlertCard'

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

  const refresh = useCallback(async () => {
    const items = await gate.listPending()
    setPending(items)
    onPendingCount(items.length)
  }, [gate, onPendingCount])

  useVisibilityPoll(active, 5000, refresh)

  const decide = async (
    id: string,
    status: 'APPROVED' | 'DENIED' | 'LEAVE_AT_GATE',
  ) => {
    await gate.decide(id, { status })
    setPending((prev) => prev.filter((e) => e.id !== id))
    onPendingCount(Math.max(0, pending.length - 1))
    onToast()
  }

  if (pending.length === 0) {
    return (
      <p className="text-sm text-[var(--text-muted)]">
        {t('resident.alertsEmpty')}
      </p>
    )
  }

  return (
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
              onDecision={(status) => void decide(entry.id, status)}
            />
          </motion.li>
        ))}
      </AnimatePresence>
    </motion.ul>
  )
}
