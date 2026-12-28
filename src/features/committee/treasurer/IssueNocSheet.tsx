import { useId, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import type { MaintenanceBill } from '@src/core/api/ledgerSchemas'
import { formatInrFromPaise } from '@src/core/ledger/formatInrFromPaise'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useAppServices } from '@src/app/services/useAppServices'
import { useFlatOutstandingPaise } from '@src/features/committee/treasurer/useFlatOutstandingPaise'
import { BottomSheet } from '@src/design-system/primitives/BottomSheet'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { InlineAlert } from '@src/features/shared/InlineAlert'
import { LoadingLine } from '@src/features/shared/LoadingLine'

type Props = {
  bill: MaintenanceBill | null
  onClose: () => void
  onSaved: () => void
}

export function IssueNocSheet({ bill, onClose, onSaved }: Props) {
  const { t } = useTranslation()
  const formId = useId()
  const dues = useFlatOutstandingPaise(bill?.flatId ?? null)

  return (
    <BottomSheet
      open={Boolean(bill)}
      title={t('treasurer.nocTitle')}
      onClose={onClose}
      footer={
        bill ? (
          <TactileButton
            variant="primary"
            type="submit"
            form={formId}
            disabled={dues.loading || dues.paise > 0}
          >
            {t('treasurer.nocConfirm')}
          </TactileButton>
        ) : null
      }
    >
      {bill ? (
        <IssueNocForm
          key={bill.id}
          bill={bill}
          formId={formId}
          dues={dues}
          onClose={onClose}
          onSaved={onSaved}
        />
      ) : null}
    </BottomSheet>
  )
}

function IssueNocForm({
  bill,
  formId,
  dues,
  onClose,
  onSaved,
}: {
  bill: MaintenanceBill
  formId: string
  dues: { paise: number; loading: boolean }
  onClose: () => void
  onSaved: () => void
}) {
  const { t } = useTranslation()
  const { ledger } = useAppServices()
  const [purpose, setPurpose] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (!purpose.trim()) {
      setError(t('treasurer.formInvalid'))
      return
    }
    if (dues.paise > 0) return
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
    <form
      id={formId}
      className="flex flex-col gap-3 pb-4"
      onSubmit={(e) => void onSubmit(e)}
    >
      <p className="font-medium">
        {t('treasurer.nocFlat', { wing: bill.wing, flat: bill.flatNumber })}
      </p>
      {dues.loading ? <LoadingLine /> : null}
      {dues.paise > 0 ? (
        <p className="text-sm text-[var(--danger)]" role="status">
          {t('treasurer.nocPendingDuesAmount', {
            amount: formatInrFromPaise(dues.paise),
          })}
        </p>
      ) : null}
      {error ? <InlineAlert message={error} /> : null}
      <label className="flex flex-col gap-2 text-sm">
        <span>{t('treasurer.nocPurpose')}</span>
        <input
          className="min-h-[var(--touch-target)] rounded-xl border border-[var(--border-subtle)] px-3"
          value={purpose}
          disabled={pending}
          onChange={(e) => setPurpose(e.target.value)}
        />
      </label>
    </form>
  )
}
