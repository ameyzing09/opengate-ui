import { motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import type { GateEntry } from '@src/core/api/gateSchemas'
import { GateEntrySummary } from '@src/features/shared/GateEntrySummary'
import { ConfirmTapButton } from '@src/design-system/primitives/ConfirmTapButton'
import { SlideToSubmitButton } from '@src/design-system/primitives/SlideToSubmitButton'
import { TactileButton } from '@src/design-system/primitives/TactileButton'

type PendingAlertCardProps = {
  entry: GateEntry
  busy?: boolean
  approveLoading?: boolean
  denyLoading?: boolean
  leaveLoading?: boolean
  onDecision: (
    status: 'APPROVED' | 'DENIED' | 'LEAVE_AT_GATE',
  ) => void | Promise<void>
}

export function PendingAlertCard({
  entry,
  busy = false,
  approveLoading = false,
  denyLoading = false,
  leaveLoading = false,
  onDecision,
}: PendingAlertCardProps) {
  return (
    <motion.article
      layout
      className="flex flex-col gap-4 rounded-2xl bg-[var(--bg-surface)] p-4 shadow-sm"
    >
      <GateEntrySummary entry={entry} />
      <ActionRow
        entry={entry}
        busy={busy}
        approveLoading={approveLoading}
        denyLoading={denyLoading}
        leaveLoading={leaveLoading}
        onDecision={onDecision}
      />
    </motion.article>
  )
}

function ActionRow({
  entry,
  busy,
  approveLoading,
  denyLoading,
  leaveLoading,
  onDecision,
}: {
  entry: GateEntry
  busy: boolean
  approveLoading: boolean
  denyLoading: boolean
  leaveLoading: boolean
  onDecision: PendingAlertCardProps['onDecision']
}) {
  const { t } = useTranslation()
  return (
    <div className="flex flex-col gap-3">
      <SlideToSubmitButton
        type="button"
        requireSlide
        label={t('resident.slideToApprove')}
        disabled={busy}
        loading={approveLoading}
        onTrigger={() => void onDecision('APPROVED')}
      />
      <div className="flex flex-wrap gap-3">
        <ConfirmTapButton
          label={t('resident.deny')}
          confirmLabel={t('resident.confirmDeny')}
          disabled={busy}
          loading={denyLoading}
          onConfirm={() => void onDecision('DENIED')}
        />
        {entry.entryType === 'DELIVERY' ? (
          <TactileButton
            variant="ghost"
            className="flex-1"
            disabled={busy}
            loading={leaveLoading}
            onClick={() => void onDecision('LEAVE_AT_GATE')}
          >
            {t('resident.leaveAtGate')}
          </TactileButton>
        ) : null}
      </div>
    </div>
  )
}
