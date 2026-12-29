import { motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import type { GateEntry } from '@src/core/api/gateSchemas'
import { GateEntrySummary } from '@src/features/shared/GateEntrySummary'
import { TactileButton } from '@src/design-system/primitives/TactileButton'

type PendingAlertCardProps = {
  entry: GateEntry
  onDecision: (
    status: 'APPROVED' | 'DENIED' | 'LEAVE_AT_GATE',
  ) => void | Promise<void>
}

export function PendingAlertCard({ entry, onDecision }: PendingAlertCardProps) {
  return (
    <motion.article
      layout
      className="flex flex-col gap-4 rounded-2xl bg-[var(--bg-surface)] p-4 shadow-sm"
    >
      <GateEntrySummary entry={entry} />
      <ActionRow entry={entry} onDecision={onDecision} />
    </motion.article>
  )
}

function ActionRow({
  entry,
  onDecision,
}: {
  entry: GateEntry
  onDecision: PendingAlertCardProps['onDecision']
}) {
  const { t } = useTranslation()
  return (
    <div className="flex flex-wrap gap-3">
      <TactileButton
        variant="ghost"
        className="flex-1"
        onClick={() => void onDecision('DENIED')}
      >
        {t('resident.deny')}
      </TactileButton>
      {entry.entryType === 'DELIVERY' ? (
        <TactileButton
          variant="ghost"
          className="flex-1"
          onClick={() => void onDecision('LEAVE_AT_GATE')}
        >
          {t('resident.leaveAtGate')}
        </TactileButton>
      ) : null}
      <TactileButton
        className="flex-1"
        onClick={() => void onDecision('APPROVED')}
      >
        {t('resident.approve')}
      </TactileButton>
    </div>
  )
}
