import { FileCheck, Receipt } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { MaintenanceBill } from '@src/core/api/ledgerSchemas'
import { formatInrFromPaise } from '@src/core/ledger/formatInrFromPaise'
import { Badge } from '@src/design-system/primitives/Badge'
import { IconBadge } from '@src/design-system/primitives/IconBadge'
import { billStatusTone } from '@src/features/ledger/billBadgeTone'

export type NocSummary = {
  nocNumber: string
  purpose: string
  issuedAt: string
}

function Row({
  anchor,
  title,
  meta,
  aside,
}: {
  anchor: ReactNode
  title: string
  meta: string
  aside: ReactNode
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-[var(--bg-surface)] p-4">
      {anchor}
      <div className="min-w-0 flex-1">
        <p className="font-semibold break-words tabular-nums">{title}</p>
        <p className="text-sm break-words text-[var(--text-muted)] tabular-nums">
          {meta}
        </p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1.5 text-right">
        {aside}
      </div>
    </div>
  )
}

export function BillRow({ bill }: { bill: MaintenanceBill }) {
  const { t } = useTranslation()
  return (
    <Row
      anchor={
        <IconBadge
          icon={Receipt}
          tone={bill.status === 'OVERDUE' ? 'rose' : 'amber'}
        />
      }
      title={bill.billingPeriod}
      meta={t('accounts.dueOn', { date: bill.dueDate })}
      aside={
        <>
          <p className="font-bold tabular-nums">
            {formatInrFromPaise(bill.amountPaise - bill.paidPaise)}
          </p>
          <Badge tone={billStatusTone(bill.status)}>
            {t(`accounts.billStatus.${bill.status}`)}
          </Badge>
        </>
      }
    />
  )
}

export function NocRow({ noc }: { noc: NocSummary }) {
  const { t } = useTranslation()
  return (
    <Row
      anchor={<IconBadge icon={FileCheck} tone="teal" />}
      title={noc.nocNumber}
      meta={noc.purpose}
      aside={<Badge tone="success">{t('accounts.nocIssued')}</Badge>}
    />
  )
}
