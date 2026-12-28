import { useId, useState, type FormEvent } from 'react'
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
  const formId = useId()

  return (
    <BottomSheet
      open={Boolean(bill)}
      title={t('treasurer.paymentTitle')}
      onClose={onClose}
      footer={
        bill ? (
          <TactileButton variant="primary" type="submit" form={formId}>
            {t('treasurer.paymentConfirm')}
          </TactileButton>
        ) : null
      }
    >
      {bill ? (
        <BillPaymentForm
          key={bill.id}
          bill={bill}
          formId={formId}
          onClose={onClose}
          onSaved={onSaved}
        />
      ) : null}
    </BottomSheet>
  )
}

function BillPaymentForm({
  bill,
  formId,
  onClose,
  onSaved,
}: {
  bill: MaintenanceBill
  formId: string
  onClose: () => void
  onSaved: () => void
}) {
  const { t } = useTranslation()
  const { ledger } = useAppServices()
  const due = bill.amountPaise - bill.paidPaise
  const [amount, setAmount] = useState('')
  const [ref, setRef] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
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
    <form
      id={formId}
      className="flex flex-col gap-3 pb-4"
      onSubmit={(e) => void onSubmit(e)}
    >
      <p className="font-medium">
        {t('treasurer.paymentFlat', {
          wing: bill.wing,
          flat: bill.flatNumber,
        })}
      </p>
      <p className="text-sm text-[var(--text-muted)]">
        {t('treasurer.paymentPeriod', { period: bill.billingPeriod })}
      </p>
      <p className="text-sm text-[var(--text-muted)]">
        {t('treasurer.paymentDue', { amount: formatInrFromPaise(due) })}
      </p>
      {error ? <InlineAlert message={error} /> : null}
      <label className="flex flex-col gap-2 text-sm">
        <span>{t('treasurer.paymentAmount')}</span>
        <input
          className="min-h-[var(--touch-target)] rounded-xl border border-[var(--border-subtle)] px-3"
          value={amount}
          disabled={pending}
          onChange={(e) => setAmount(e.target.value)}
        />
      </label>
      <label className="flex flex-col gap-2 text-sm">
        <span>{t('treasurer.paymentRef')}</span>
        <input
          className="min-h-[var(--touch-target)] rounded-xl border border-[var(--border-subtle)] px-3"
          value={ref}
          disabled={pending}
          onChange={(e) => setRef(e.target.value)}
        />
      </label>
    </form>
  )
}
