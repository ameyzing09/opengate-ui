import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { MaintenanceBill } from '@src/core/api/ledgerSchemas'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useVisibilityPoll } from '@src/app/hooks/useVisibilityPoll'
import { useAppServices } from '@src/app/services/useAppServices'
import { SkeletonCard } from '@src/design-system/primitives/Skeleton'
import { DuesHeroCard } from '@src/features/ledger/tabs/DuesHeroCard'
import {
  BillRow,
  NocRow,
  type NocSummary,
} from '@src/features/ledger/tabs/DuesRows'
import { InlineAlert } from '@src/features/shared/InlineAlert'

export function MyDuesPanel({ active }: { active: boolean }) {
  const { t } = useTranslation()
  const { ledger } = useAppServices()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [totals, setTotals] = useState({ outstanding: 0, paid: 0, billed: 0 })
  const [bills, setBills] = useState<MaintenanceBill[]>([])
  const [nocs, setNocs] = useState<NocSummary[]>([])

  const refresh = useCallback(async () => {
    if (!active) return
    try {
      const data = await ledger.getMyFlatLedger()
      setTotals({
        outstanding: data.outstandingPaise,
        paid: data.totalPaidPaise,
        billed: data.totalBilledPaise,
      })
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

  if (loading) return <SkeletonCard />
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
      <DuesHeroCard {...totals} />
      <div className="flex flex-col gap-3">
        <h2 className="text-base font-semibold">{t('accounts.billsTitle')}</h2>
        {bills.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)]">
            {t('accounts.billsEmpty')}
          </p>
        ) : (
          bills.map((bill) => <BillRow key={bill.id} bill={bill} />)
        )}
      </div>
      <div className="flex flex-col gap-3">
        <h2 className="text-base font-semibold">{t('accounts.nocTitle')}</h2>
        {nocs.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)]">
            {t('accounts.nocEmpty')}
          </p>
        ) : (
          nocs.map((noc) => <NocRow key={noc.nocNumber} noc={noc} />)
        )}
      </div>
    </section>
  )
}
