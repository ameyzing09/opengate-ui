import { motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import type { GateEntry } from '@src/core/api/gateSchemas'
import { EntryTypeBadge } from '@src/features/shared/EntryTypeBadge'
import { formatFlatLabel } from '@src/features/shared/formatFlatLabel'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { EntryPhotoThumb } from '@src/features/resident/components/EntryPhotoThumb'

type PendingAlertCardProps = {
  entry: GateEntry
  onDecision: (
    status: 'APPROVED' | 'DENIED' | 'LEAVE_AT_GATE',
  ) => void | Promise<void>
}

export function PendingAlertCard({ entry, onDecision }: PendingAlertCardProps) {
  const { t } = useTranslation()
  const title =
    entry.deliveryPartner != null
      ? t(`delivery.${entry.deliveryPartner}`)
      : (entry.visitorName ?? '—')
  const time = new Date(entry.createdAt).toLocaleString()

  return (
    <motion.article
      layout
      className="flex flex-col gap-3 rounded-2xl bg-[var(--bg-surface)] p-4 shadow-sm"
    >
      <div className="flex flex-wrap items-center gap-2">
        <EntryTypeBadge type={entry.entryType} />
        <span className="text-xs text-[var(--text-muted)]">{time}</span>
      </div>
      <div className="flex gap-3">
        <div className="flex-1">
          <p className="text-base font-semibold">{title}</p>
          <p className="text-sm text-[var(--text-muted)]">
            {formatFlatLabel(entry.wing, entry.flatNumber)}
          </p>
        </div>
        {entry.hasPhoto ? <EntryPhotoThumb entryId={entry.id} /> : null}
      </div>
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
    <div className="flex flex-wrap gap-2">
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
