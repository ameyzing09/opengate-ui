import { useId, useRef, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import {
  expensePaymentModeSchema,
  societyExpenseCategorySchema,
  type SocietyExpenseCategory,
  type ExpensePaymentMode,
} from '@src/core/api/ledgerSchemas'
import { parseRupeeInputToPaise } from '@src/core/ledger/formatInrFromPaise'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useAppServices } from '@src/app/services/useAppServices'
import { BottomSheet } from '@src/design-system/primitives/BottomSheet'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { InlineAlert } from '@src/features/shared/InlineAlert'

const categories = societyExpenseCategorySchema.options
const paymentModes = expensePaymentModeSchema.options

type Props = { open: boolean; onClose: () => void; onSaved: () => void }

export function LogExpenseSheet({ open, onClose, onSaved }: Props) {
  const { t } = useTranslation()
  const formId = useId()
  const [pending, setPending] = useState(false)

  return (
    <BottomSheet
      open={open}
      title={t('treasurer.expenseTitle')}
      onClose={onClose}
      footer={
        open ? (
          <TactileButton
            variant="primary"
            type="submit"
            form={formId}
            loading={pending}
            disabled={pending}
          >
            {t('treasurer.expenseConfirm')}
          </TactileButton>
        ) : null
      }
    >
      {open ? (
        <LogExpenseForm
          formId={formId}
          pending={pending}
          setPending={setPending}
          onClose={onClose}
          onSaved={onSaved}
        />
      ) : null}
    </BottomSheet>
  )
}

function LogExpenseForm({
  formId,
  pending,
  setPending,
  onClose,
  onSaved,
}: {
  formId: string
  pending: boolean
  setPending: (v: boolean) => void
  onClose: () => void
  onSaved: () => void
}) {
  const { t } = useTranslation()
  const { ledger } = useAppServices()
  const fileRef = useRef<HTMLInputElement>(null)
  const [title, setTitle] = useState('')
  const [vendorName, setVendorName] = useState('')
  const [amount, setAmount] = useState('')
  const [expenseDate, setExpenseDate] = useState('')
  const [category, setCategory] =
    useState<SocietyExpenseCategory>('MAINTENANCE')
  const [paymentMode, setPaymentMode] = useState<ExpensePaymentMode>('UPI')
  const [error, setError] = useState<string | null>(null)

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const amountPaise = parseRupeeInputToPaise(amount)
    if (
      !title.trim() ||
      !vendorName.trim() ||
      !expenseDate ||
      amountPaise === null
    ) {
      setError(t('treasurer.formInvalid'))
      return
    }
    const file = fileRef.current?.files?.[0]
    setPending(true)
    try {
      await ledger.createExpense(
        {
          title: title.trim(),
          category,
          vendorName: vendorName.trim(),
          amountPaise,
          expenseDate,
          paymentMode,
        },
        file,
      )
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
      <TextField
        label={t('treasurer.expenseName')}
        value={title}
        disabled={pending}
        onChange={setTitle}
      />
      <TextField
        label={t('treasurer.expenseVendor')}
        value={vendorName}
        disabled={pending}
        onChange={setVendorName}
      />
      <TextField
        label={t('treasurer.billAmount')}
        value={amount}
        disabled={pending}
        onChange={setAmount}
      />
      <label className="flex flex-col gap-2 text-sm">
        <span>{t('treasurer.expenseDate')}</span>
        <input
          type="date"
          className="min-h-[var(--touch-target)] rounded-xl border border-[var(--border-subtle)] px-3"
          value={expenseDate}
          disabled={pending}
          onChange={(e) => setExpenseDate(e.target.value)}
        />
      </label>
      <label className="flex flex-col gap-2 text-sm">
        <span>{t('treasurer.expenseCategory')}</span>
        <select
          className="min-h-[var(--touch-target)] rounded-xl border border-[var(--border-subtle)] px-3"
          value={category}
          onChange={(e) =>
            setCategory(e.target.value as SocietyExpenseCategory)
          }
        >
          {categories.map((c) => (
            <option key={c} value={c}>
              {t(`accounts.expenseCategory.${c}`)}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-2 text-sm">
        <span>{t('treasurer.paymentModeLabel')}</span>
        <select
          className="min-h-[var(--touch-target)] rounded-xl border border-[var(--border-subtle)] px-3"
          value={paymentMode}
          onChange={(e) => setPaymentMode(e.target.value as ExpensePaymentMode)}
        >
          {paymentModes.map((m) => (
            <option key={m} value={m}>
              {t(`treasurer.paymentMode.${m}`)}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-2 text-sm">
        <span>{t('treasurer.expenseReceipt')}</span>
        <input ref={fileRef} type="file" accept="image/*,application/pdf" />
      </label>
    </form>
  )
}

function TextField({
  label,
  value,
  onChange,
  disabled,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  disabled?: boolean
}) {
  return (
    <label className="flex flex-col gap-2 text-sm">
      <span>{label}</span>
      <input
        className="min-h-[var(--touch-target)] rounded-xl border border-[var(--border-subtle)] px-3"
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  )
}
