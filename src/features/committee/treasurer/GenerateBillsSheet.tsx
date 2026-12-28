import { useId, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { parseRupeeInputToPaise } from '@src/core/ledger/formatInrFromPaise'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useAppServices } from '@src/app/services/useAppServices'
import { BottomSheet } from '@src/design-system/primitives/BottomSheet'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { InlineAlert } from '@src/features/shared/InlineAlert'

type Props = {
  open: boolean
  onClose: () => void
  onSaved: () => void
}

export function GenerateBillsSheet({ open, onClose, onSaved }: Props) {
  const { t } = useTranslation()
  const formId = useId()

  return (
    <BottomSheet
      open={open}
      title={t('treasurer.generateTitle')}
      onClose={onClose}
      footer={
        open ? (
          <TactileButton variant="primary" type="submit" form={formId}>
            {t('treasurer.generateConfirm')}
          </TactileButton>
        ) : null
      }
    >
      {open ? (
        <GenerateBillsForm
          formId={formId}
          onClose={onClose}
          onSaved={onSaved}
        />
      ) : null}
    </BottomSheet>
  )
}

function GenerateBillsForm({
  formId,
  onClose,
  onSaved,
}: {
  formId: string
  onClose: () => void
  onSaved: () => void
}) {
  const { t } = useTranslation()
  const { ledger } = useAppServices()
  const [period, setPeriod] = useState('')
  const [amount, setAmount] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const amountPaise = parseRupeeInputToPaise(amount)
    if (!period || !dueDate || amountPaise === null) {
      setError(t('treasurer.formInvalid'))
      return
    }
    setPending(true)
    setError(null)
    try {
      await ledger.generateBills({
        billingPeriod: period,
        amountPaise,
        dueDate,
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
      {error ? <InlineAlert message={error} /> : null}
      <Field
        label={t('treasurer.billingPeriod')}
        type="month"
        value={period}
        onChange={setPeriod}
      />
      <Field
        label={t('treasurer.billAmount')}
        type="text"
        value={amount}
        onChange={setAmount}
        disabled={pending}
      />
      <Field
        label={t('treasurer.dueDate')}
        type="date"
        value={dueDate}
        onChange={setDueDate}
        disabled={pending}
      />
    </form>
  )
}

function Field({
  label,
  type,
  value,
  onChange,
  disabled,
}: {
  label: string
  type: 'month' | 'date' | 'text'
  value: string
  onChange: (v: string) => void
  disabled?: boolean
}) {
  return (
    <label className="flex flex-col gap-2 text-sm">
      <span className="text-[var(--text-muted)]">{label}</span>
      <input
        type={type}
        disabled={disabled}
        className="min-h-[var(--touch-target)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  )
}
