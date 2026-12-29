import { useTranslation } from 'react-i18next'
import type { GateEntry } from '@src/core/api/gateSchemas'
import { ConfirmTapButton } from '@src/design-system/primitives/ConfirmTapButton'
import { SlideToSubmitButton } from '@src/design-system/primitives/SlideToSubmitButton'
import { GateEntrySummary } from '@src/features/shared/GateEntrySummary'

export type PendingGateAlertCardProps = {
  entry: GateEntry
  busy?: boolean
  approveLoading?: boolean
  denyLoading?: boolean
  leaveLoading?: boolean
  decisionError?: string | null
  onClearError?: () => void
  onDecision: (
    status: 'APPROVED' | 'DENIED' | 'LEAVE_AT_GATE',
  ) => void | Promise<void>
}

export function PendingGateAlertCard({
  entry,
  busy = false,
  approveLoading = false,
  denyLoading = false,
  leaveLoading = false,
  decisionError = null,
  onClearError,
  onDecision,
}: PendingGateAlertCardProps) {
  const { t } = useTranslation()
  const isChildExit = entry.entryType === 'CHILD_EXIT'
  const slideLabel = isChildExit
    ? t('resident.slideToAllowChildExit')
    : t('resident.slideToApprove')

  return (
    <div className="flex flex-col gap-3">
      <GateEntrySummary entry={entry} />
      <EntryMeta entry={entry} />
      {decisionError ? (
        <p role="alert" className="text-sm text-[var(--danger)]">
          {decisionError}
          {onClearError ? (
            <button
              type="button"
              className="ms-2 font-semibold underline"
              onClick={onClearError}
            >
              {t('ux.retry')}
            </button>
          ) : null}
        </p>
      ) : null}
      <SlideToSubmitButton
        type="button"
        requireSlide
        tone={isChildExit ? 'danger' : 'accent'}
        label={slideLabel}
        disabled={busy}
        loading={approveLoading}
        resetKey={decisionError ? 1 : 0}
        onTrigger={() => void onDecision('APPROVED')}
      />
      <div className="flex flex-wrap gap-2">
        <ConfirmTapButton
          label={t('resident.deny')}
          confirmLabel={t('resident.confirmDeny')}
          disabled={busy}
          loading={denyLoading}
          onConfirm={() => void onDecision('DENIED')}
        />
        {entry.entryType === 'DELIVERY' ? (
          <ConfirmTapButton
            label={t('resident.leaveAtGate')}
            confirmLabel={t('resident.confirmLeaveAtGate')}
            disabled={busy}
            loading={leaveLoading}
            onConfirm={() => void onDecision('LEAVE_AT_GATE')}
          />
        ) : null}
      </div>
    </div>
  )
}

function EntryMeta({ entry }: { entry: GateEntry }) {
  const { t } = useTranslation()
  if (!entry.vehicleNumber && !entry.note) return null
  return (
    <dl className="flex flex-col gap-1 text-sm text-[var(--text-muted)]">
      {entry.vehicleNumber ? (
        <div className="flex flex-wrap gap-x-2">
          <dt className="font-medium text-[var(--text-primary)]">
            {t('resident.vehiclePlate')}
          </dt>
          <dd className="font-semibold tabular-nums">{entry.vehicleNumber}</dd>
        </div>
      ) : null}
      {entry.note ? (
        <div>
          <dt className="sr-only">{t('resident.entryNote')}</dt>
          <dd>{entry.note}</dd>
        </div>
      ) : null}
    </dl>
  )
}
