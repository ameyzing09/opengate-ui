import {
  Briefcase,
  Hammer,
  Handshake,
  Receipt,
  Users,
  Wrench,
  Zap,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { SocietyExpense } from '@src/core/api/ledgerSchemas'
import { formatInrFromPaise } from '@src/core/ledger/formatInrFromPaise'
import { IconBadge } from '@src/design-system/primitives/IconBadge'
import { TactileButton } from '@src/design-system/primitives/TactileButton'

const ANCHOR = {
  MAINTENANCE: { icon: Wrench, tone: 'teal' },
  UTILITIES: { icon: Zap, tone: 'amber' },
  STAFF_SALARY: { icon: Users, tone: 'sky' },
  VENDOR_AMC: { icon: Handshake, tone: 'peach' },
  REPAIRS: { icon: Hammer, tone: 'rose' },
  ADMIN: { icon: Briefcase, tone: 'sky' },
  OTHER: { icon: Receipt, tone: 'neutral' },
} as const

export function ExpenseRow({
  row,
  onReceipt,
}: {
  row: SocietyExpense
  onReceipt: () => void
}) {
  const { t } = useTranslation()
  return (
    <article className="flex flex-col gap-3 rounded-2xl bg-[var(--bg-surface)] p-4">
      <div className="flex items-center gap-3">
        <IconBadge {...ANCHOR[row.category]} />
        <div className="min-w-0 flex-1">
          <p className="leading-snug font-semibold break-words">{row.title}</p>
          <p className="text-sm text-[var(--text-muted)] tabular-nums">
            {t(`accounts.expenseCategory.${row.category}`)} ·{' '}
            <span className="whitespace-nowrap">{row.expenseDate}</span>
          </p>
        </div>
        <p className="shrink-0 font-bold tabular-nums">
          {formatInrFromPaise(row.amountPaise)}
        </p>
      </div>
      {row.hasReceipt ? (
        <TactileButton variant="ghost" onClick={onReceipt}>
          {t('accounts.viewReceipt')}
        </TactileButton>
      ) : null}
    </article>
  )
}
