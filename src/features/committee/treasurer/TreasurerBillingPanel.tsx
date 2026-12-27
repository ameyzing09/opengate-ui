import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { MaintenanceBill } from '@src/core/api/ledgerSchemas'
import { formatInrFromPaise } from '@src/core/ledger/formatInrFromPaise'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useVisibilityPoll } from '@src/app/hooks/useVisibilityPoll'
import { useAppServices } from '@src/app/services/useAppServices'
import { Badge } from '@src/design-system/primitives/Badge'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { billStatusTone } from '@src/features/ledger/billBadgeTone'
import { BillPaymentSheet } from '@src/features/committee/treasurer/BillPaymentSheet'
import { GenerateBillsSheet } from '@src/features/committee/treasurer/GenerateBillsSheet'
import { IssueNocSheet } from '@src/features/committee/treasurer/IssueNocSheet'
import { InlineAlert } from '@src/features/shared/InlineAlert'
import { LoadingLine } from '@src/features/shared/LoadingLine'

export function TreasurerBillingPanel({ active }: { active: boolean }) {
  const { t } = useTranslation()
  const { ledger } = useAppServices()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [rows, setRows] = useState<MaintenanceBill[]>([])
  const [generateOpen, setGenerateOpen] = useState(false)
  const [payBill, setPayBill] = useState<MaintenanceBill | null>(null)
  const [nocBill, setNocBill] = useState<MaintenanceBill | null>(null)

  const refresh = useCallback(async () => {
    if (!active) return
    try {
      setRows(await ledger.listBills())
      setError(null)
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [active, ledger])

  useVisibilityPoll(active, 10_000, refresh)

  return (
    <section className="flex flex-col gap-3">
      <TactileButton variant="primary" onClick={() => setGenerateOpen(true)}>
        {t('treasurer.generateBills')}
      </TactileButton>
      {loading ? <LoadingLine /> : null}
      {error ? (
        <InlineAlert
          message={error}
          onRetry={() => {
            setLoading(true)
            void refresh()
          }}
        />
      ) : null}
      {!loading && !error && rows.length === 0 ? (
        <p className="text-sm text-[var(--text-muted)]">
          {t('treasurer.billsEmpty')}
        </p>
      ) : null}
      {rows.map((bill) => (
        <article
          key={bill.id}
          className="flex flex-col gap-3 rounded-2xl bg-[var(--bg-surface)] p-4"
        >
          <BillCardHeader bill={bill} />
          <BillCardActions
            onPay={() => setPayBill(bill)}
            onNoc={() => setNocBill(bill)}
          />
        </article>
      ))}
      <GenerateBillsSheet
        open={generateOpen}
        onClose={() => setGenerateOpen(false)}
        onSaved={() => void refresh()}
      />
      <BillPaymentSheet
        bill={payBill}
        onClose={() => setPayBill(null)}
        onSaved={() => void refresh()}
      />
      <IssueNocSheet
        bill={nocBill}
        onClose={() => setNocBill(null)}
        onSaved={() => void refresh()}
      />
    </section>
  )
}

function BillCardHeader({ bill }: { bill: MaintenanceBill }) {
  return (
    <div className="flex justify-between gap-3">
      <div>
        <p className="font-medium">
          {bill.wing}-{bill.flatNumber}
        </p>
        <p className="text-sm text-[var(--text-muted)]">{bill.billingPeriod}</p>
      </div>
      <BillCardBadge bill={bill} />
    </div>
  )
}

function BillCardBadge({ bill }: { bill: MaintenanceBill }) {
  const { t } = useTranslation()
  return (
    <div className="flex flex-col items-end gap-2">
      <Badge tone={billStatusTone(bill.status)}>
        {t(`accounts.billStatus.${bill.status}`)}
      </Badge>
      <p className="font-semibold">
        {formatInrFromPaise(bill.amountPaise - bill.paidPaise)}
      </p>
    </div>
  )
}

function BillCardActions({
  onPay,
  onNoc,
}: {
  onPay: () => void
  onNoc: () => void
}) {
  const { t } = useTranslation()
  return (
    <div className="flex flex-wrap gap-3">
      <TactileButton variant="ghost" onClick={onPay}>
        {t('treasurer.recordPayment')}
      </TactileButton>
      <TactileButton variant="ghost" onClick={onNoc}>
        {t('treasurer.issueNoc')}
      </TactileButton>
    </div>
  )
}
