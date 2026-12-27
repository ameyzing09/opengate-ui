import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { MaintenanceBill } from '@src/core/api/ledgerSchemas'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useAppServices } from '@src/app/services/useAppServices'
import { BottomSheet } from '@src/design-system/primitives/BottomSheet'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { InlineAlert } from '@src/features/shared/InlineAlert'

type Props = {
  bill: MaintenanceBill | null
  onClose: () => void
  onSaved: () => void
}

export function IssueNocSheet({ bill, onClose, onSaved }: Props) {
  const { t } = useTranslation()
  const { ledger } = useAppServices()
  const [purpose, setPurpose] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const hasDues = bill
    ? bill.status !== 'PAID' && bill.amountPaise > bill.paidPaise
    : false

  const submit = async () => {
    if (!bill || !purpose.trim()) {
      setError(t('treasurer.formInvalid'))
      return
    }
    setPending(true)
    try {
      await ledger.issueNoc(bill.flatId, { purpose: purpose.trim() })
      onSaved()
      onClose()
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    } finally {
      setPending(false)
    }
  }

  return (
    <BottomSheet
      open={Boolean(bill)}
      title={t('treasurer.nocTitle')}
      onClose={onClose}
      footer={
        <TactileButton
          variant="primary"
          disabled={pending}
          onClick={() => void submit()}
        >
          {t('treasurer.nocConfirm')}
        </TactileButton>
      }
    >
      <div className="flex flex-col gap-3 pb-4">
        {hasDues ? (
          <p className="text-sm text-[var(--danger)]" role="alert">
            {t('treasurer.nocPendingDues')}
          </p>
        ) : null}
        {error ? <InlineAlert message={error} /> : null}
        <label className="flex flex-col gap-2 text-sm">
          <span>{t('treasurer.nocPurpose')}</span>
          <input
            className="min-h-[var(--touch-target)] rounded-xl border border-[var(--border-subtle)] px-3"
            value={purpose}
            onChange={(e) => setPurpose(e.target.value)}
          />
        </label>
      </div>
    </BottomSheet>
  )
}
