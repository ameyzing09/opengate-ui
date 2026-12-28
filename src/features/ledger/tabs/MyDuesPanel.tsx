import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { MaintenanceBill } from '@src/core/api/ledgerSchemas'
import { formatInrFromPaise } from '@src/core/ledger/formatInrFromPaise'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useVisibilityPoll } from '@src/app/hooks/useVisibilityPoll'
import { useAppServices } from '@src/app/services/useAppServices'
import { Badge } from '@src/design-system/primitives/Badge'
import { billStatusTone } from '@src/features/ledger/billBadgeTone'
import { InlineAlert } from '@src/features/shared/InlineAlert'
import { LoadingLine } from '@src/features/shared/LoadingLine'

export function MyDuesPanel({ active }: { active: boolean }) {
  const { t } = useTranslation()
  const { ledger } = useAppServices()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [outstanding, setOutstanding] = useState(0)
  const [bills, setBills] = useState<MaintenanceBill[]>([])
  const [nocs, setNocs] = useState<
    { nocNumber: string; purpose: string; issuedAt: string }[]
  >([])

  const refresh = useCallback(async () => {
    if (!active) return
    try {
      const data = await ledger.getMyFlatLedger()
      setOutstanding(data.outstandingPaise)
      setBills(data.bills)
      setNocs(data.nocs)
      setError(null)
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [active, ledger])

  useVisibilityPoll(active, 12_000, refresh)

  if (loading) return <LoadingLine />
  if (error) {
    return (
      <InlineAlert
        message={error}
        onRetry={() => {
          setLoading(true)
          void refresh()
        }}
      />
    )
  }

  return (
    <section className="flex flex-col gap-4">
      <article className="rounded-2xl bg-[var(--bg-surface)] p-4">
        <p className="text-sm text-[var(--text-muted)]">
          {t('accounts.outstandingLabel')}
        </p>
        <p className="text-2xl font-bold">{formatInrFromPaise(outstanding)}</p>
      </article>
      <div className="flex flex-col gap-3">
        <h2 className="text-base font-semibold">{t('accounts.billsTitle')}</h2>
        {bills.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)]">
            {t('accounts.billsEmpty')}
          </p>
        ) : (
          bills.map((bill) => <BillRow key={bill.id} bill={bill} t={t} />)
        )}
      </div>
      <div className="flex flex-col gap-3">
        <h2 className="text-base font-semibold">{t('accounts.nocTitle')}</h2>
        {nocs.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)]">
            {t('accounts.nocEmpty')}
          </p>
        ) : (
          nocs.map((noc) => (
            <div
              key={noc.nocNumber}
              className="rounded-2xl bg-[var(--bg-surface)] p-4"
            >
              <p className="font-semibold">{noc.nocNumber}</p>
              <p className="text-sm text-[var(--text-muted)]">{noc.purpose}</p>
            </div>
          ))
        )}
      </div>
    </section>
  )
}

function BillRow({
  bill,
  t,
}: {
  bill: MaintenanceBill
  t: ReturnType<typeof useTranslation>['t']
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl bg-[var(--bg-surface)] p-4">
      <div>
        <p className="font-medium">{bill.billingPeriod}</p>
        <p className="text-sm text-[var(--text-muted)]">
          {t('accounts.dueOn', { date: bill.dueDate })}
        </p>
      </div>
      <div className="flex flex-col items-end gap-2">
        <Badge tone={billStatusTone(bill.status)}>
          {t(`accounts.billStatus.${bill.status}`)}
        </Badge>
        <p className="font-semibold">
          {formatInrFromPaise(bill.amountPaise - bill.paidPaise)}
        </p>
      </div>
    </div>
  )
}
