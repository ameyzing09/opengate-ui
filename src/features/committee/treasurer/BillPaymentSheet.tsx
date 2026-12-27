import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { MaintenanceBill } from '@src/core/api/ledgerSchemas'
import {
  formatInrFromPaise,
  parseRupeeInputToPaise,
} from '@src/core/ledger/formatInrFromPaise'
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

export function BillPaymentSheet({ bill, onClose, onSaved }: Props) {
  const { t } = useTranslation()
  const { ledger } = useAppServices()
  const due = bill ? bill.amountPaise - bill.paidPaise : 0
  const [amount, setAmount] = useState('')
  const [ref, setRef] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async () => {
    if (!bill) return
    const paymentAmountPaise = parseRupeeInputToPaise(amount)
    if (paymentAmountPaise === null) {
      setError(t('treasurer.formInvalid'))
      return
    }
    setPending(true)
    try {
      await ledger.recordPayment(bill.id, {
        paymentAmountPaise,
        paymentRef: ref || undefined,
      })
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
      title={t('treasurer.paymentTitle')}
      onClose={onClose}
      footer={
        <TactileButton
          variant="primary"
          disabled={pending}
          onClick={() => void submit()}
        >
          {t('treasurer.paymentConfirm')}
        </TactileButton>
      }
    >
      <div className="flex flex-col gap-3 pb-4">
        {bill ? (
          <p className="text-sm text-[var(--text-muted)]">
            {t('treasurer.paymentDue', { amount: formatInrFromPaise(due) })}
          </p>
        ) : null}
        {error ? <InlineAlert message={error} /> : null}
        <label className="flex flex-col gap-2 text-sm">
          <span>{t('treasurer.paymentAmount')}</span>
          <input
            className="min-h-[var(--touch-target)] rounded-xl border border-[var(--border-subtle)] px-3"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </label>
        <label className="flex flex-col gap-2 text-sm">
          <span>{t('treasurer.paymentRef')}</span>
          <input
            className="min-h-[var(--touch-target)] rounded-xl border border-[var(--border-subtle)] px-3"
            value={ref}
            onChange={(e) => setRef(e.target.value)}
          />
        </label>
      </div>
    </BottomSheet>
  )
}
