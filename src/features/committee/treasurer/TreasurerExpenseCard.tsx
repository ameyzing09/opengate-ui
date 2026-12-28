import { useTranslation } from 'react-i18next'
import type { SocietyExpense } from '@src/core/api/ledgerSchemas'
import { formatInrFromPaise } from '@src/core/ledger/formatInrFromPaise'
import { Badge } from '@src/design-system/primitives/Badge'
import { TactileButton } from '@src/design-system/primitives/TactileButton'

type Props = {
  expense: SocietyExpense
  onViewReceipt: (id: string) => void
}

export function TreasurerExpenseCard({ expense, onViewReceipt }: Props) {
  const { t } = useTranslation()
  return (
    <article className="flex flex-col gap-3 rounded-2xl bg-[var(--bg-surface)] p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className="font-medium">{expense.title}</p>
          <p className="text-sm text-[var(--text-muted)]">
            {expense.vendorName} · {formatInrFromPaise(expense.amountPaise)} ·{' '}
            {expense.expenseDate}
          </p>
        </div>
        <Badge tone="neutral">
          {t(`treasurer.paymentMode.${expense.paymentMode}`)}
        </Badge>
      </div>
      {expense.hasReceipt ? (
        <TactileButton
          variant="ghost"
          onClick={() => onViewReceipt(expense.id)}
        >
          {t('accounts.viewReceipt')}
        </TactileButton>
      ) : null}
    </article>
  )
}
