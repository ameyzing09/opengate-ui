import { useState } from 'react'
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
  const { ledger } = useAppServices()
  const [period, setPeriod] = useState('')
  const [amount, setAmount] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async () => {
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
    <BottomSheet
      open={open}
      title={t('treasurer.generateTitle')}
      onClose={onClose}
      footer={
        <TactileButton
          variant="primary"
          disabled={pending}
          onClick={() => void submit()}
        >
          {t('treasurer.generateConfirm')}
        </TactileButton>
      }
    >
      <form
        className="flex flex-col gap-3 pb-4"
        onSubmit={(e) => e.preventDefault()}
      >
        {error ? <InlineAlert message={error} /> : null}
        <Field
          label={t('treasurer.billingPeriod')}
          value={period}
          onChange={setPeriod}
          placeholder="2026-12"
        />
        <Field
          label={t('treasurer.billAmount')}
          value={amount}
          onChange={setAmount}
          placeholder="3500"
        />
        <Field
          label={t('treasurer.dueDate')}
          value={dueDate}
          onChange={setDueDate}
          placeholder="2026-12-15"
        />
      </form>
    </BottomSheet>
  )
}

function Field({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  placeholder: string
}) {
  return (
    <label className="flex flex-col gap-2 text-sm">
      <span className="text-[var(--text-muted)]">{label}</span>
      <input
        className="min-h-[var(--touch-target)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  )
}
