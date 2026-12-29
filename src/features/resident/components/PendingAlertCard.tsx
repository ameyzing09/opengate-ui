import { motion } from 'motion/react'
import {
  PendingGateAlertCard,
  type PendingGateAlertCardProps,
} from '@src/features/resident/PendingGateAlertCard'

type PendingAlertCardProps = Omit<
  PendingGateAlertCardProps,
  'decisionError' | 'onClearError'
> & {
  decisionError?: string | null
  onClearError?: () => void
}

export function PendingAlertCard(props: PendingAlertCardProps) {
  return (
    <motion.article
      layout
      className="flex flex-col gap-4 rounded-2xl bg-[var(--bg-surface)] p-4 shadow-sm"
    >
      <PendingGateAlertCard {...props} />
    </motion.article>
  )
}
