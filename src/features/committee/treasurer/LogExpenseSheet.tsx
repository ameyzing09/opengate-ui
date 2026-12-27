import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { SocietyExpenseCategory } from '@src/core/api/ledgerSchemas'
import { parseRupeeInputToPaise } from '@src/core/ledger/formatInrFromPaise'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useAppServices } from '@src/app/services/useAppServices'
import { BottomSheet } from '@src/design-system/primitives/BottomSheet'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { InlineAlert } from '@src/features/shared/InlineAlert'

const categories: SocietyExpenseCategory[] = [
  'MAINTENANCE',
  'UTILITIES',
  'STAFF_SALARY',
  'VENDOR_AMC',
  'REPAIRS',
  'ADMIN',
  'OTHER',
]

type Props = { open: boolean; onClose: () => void; onSaved: () => void }

export function LogExpenseSheet({ open, onClose, onSaved }: Props) {
  const { t } = useTranslation()
  const { ledger } = useAppServices()
  const fileRef = useRef<HTMLInputElement>(null)
  const [title, setTitle] = useState('')
  const [vendorName, setVendorName] = useState('')
  const [amount, setAmount] = useState('')
  const [expenseDate, setExpenseDate] = useState('')
  const [category, setCategory] =
    useState<SocietyExpenseCategory>('MAINTENANCE')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async () => {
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
          paymentMode: 'UPI',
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
    <BottomSheet
      open={open}
      title={t('treasurer.expenseTitle')}
      onClose={onClose}
      footer={
        <TactileButton
          variant="primary"
          disabled={pending}
          onClick={() => void submit()}
        >
          {t('treasurer.expenseConfirm')}
        </TactileButton>
      }
    >
      <div className="flex flex-col gap-3 pb-4">
        {error ? <InlineAlert message={error} /> : null}
        <TextField
          label={t('treasurer.expenseName')}
          value={title}
          onChange={setTitle}
        />
        <TextField
          label={t('treasurer.expenseVendor')}
          value={vendorName}
          onChange={setVendorName}
        />
        <TextField
          label={t('treasurer.billAmount')}
          value={amount}
          onChange={setAmount}
        />
        <TextField
          label={t('treasurer.expenseDate')}
          value={expenseDate}
          onChange={setExpenseDate}
        />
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
          <span>{t('treasurer.expenseReceipt')}</span>
          <input ref={fileRef} type="file" accept="image/*,application/pdf" />
        </label>
      </div>
    </BottomSheet>
  )
}

function TextField({
  label,
  value,
  onChange,
}: {
  label: string
  value: string
  onChange: (v: string) => void
}) {
  return (
    <label className="flex flex-col gap-2 text-sm">
      <span>{label}</span>
      <input
        className="min-h-[var(--touch-target)] rounded-xl border border-[var(--border-subtle)] px-3"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  )
}
