import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  maintenanceBillStatusSchema,
  type MaintenanceBill,
  type MaintenanceBillStatus,
} from '@src/core/api/ledgerSchemas'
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

const statuses = maintenanceBillStatusSchema.options

export function TreasurerBillingPanel({ active }: { active: boolean }) {
  const { t } = useTranslation()
  const { ledger } = useAppServices()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [rows, setRows] = useState<MaintenanceBill[]>([])
  const [billingPeriod, setBillingPeriod] = useState('')
  const [statusFilter, setStatusFilter] = useState<MaintenanceBillStatus | ''>(
    '',
  )
  const [generateOpen, setGenerateOpen] = useState(false)
  const [payBill, setPayBill] = useState<MaintenanceBill | null>(null)
  const [nocBill, setNocBill] = useState<MaintenanceBill | null>(null)

  const refresh = useCallback(async () => {
    if (!active) return
    try {
      setRows(
        await ledger.listBills({
          billingPeriod: billingPeriod || undefined,
          status: statusFilter || undefined,
        }),
      )
      setError(null)
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [active, ledger, billingPeriod, statusFilter])

  useVisibilityPoll(active, 45_000, refresh)

  return (
    <section className="flex flex-col gap-3">
      <TactileButton variant="primary" onClick={() => setGenerateOpen(true)}>
        {t('treasurer.generateBills')}
      </TactileButton>
      <BillingFilters
        t={t}
        billingPeriod={billingPeriod}
        setBillingPeriod={setBillingPeriod}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
      />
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

function BillingFilters(props: {
  t: (k: string) => string
  billingPeriod: string
  setBillingPeriod: (v: string) => void
  statusFilter: MaintenanceBillStatus | ''
  setStatusFilter: (v: MaintenanceBillStatus | '') => void
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <label className="flex flex-1 flex-col gap-2 text-sm">
        <span>{props.t('treasurer.filterBillingPeriod')}</span>
        <input
          type="month"
          className="min-h-[var(--touch-target)] rounded-xl border border-[var(--border-subtle)] px-3"
          value={props.billingPeriod}
          onChange={(e) => props.setBillingPeriod(e.target.value)}
        />
      </label>
      <label className="flex flex-1 flex-col gap-2 text-sm">
        <span>{props.t('treasurer.filterStatus')}</span>
        <select
          className="min-h-[var(--touch-target)] rounded-xl border border-[var(--border-subtle)] px-3"
          value={props.statusFilter}
          onChange={(e) =>
            props.setStatusFilter(e.target.value as MaintenanceBillStatus | '')
          }
        >
          <option value="">{props.t('treasurer.filterStatusAll')}</option>
          {statuses.map((s) => (
            <option key={s} value={s}>
              {props.t(`accounts.billStatus.${s}`)}
            </option>
          ))}
        </select>
      </label>
    </div>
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
