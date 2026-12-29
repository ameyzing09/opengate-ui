import { useCallback, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { SocietyExpense } from '@src/core/api/ledgerSchemas'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useVisibilityPoll } from '@src/app/hooks/useVisibilityPoll'
import { useAppServices } from '@src/app/services/useAppServices'
import { SkeletonCard } from '@src/design-system/primitives/Skeleton'
import { ExpenseRow } from '@src/features/ledger/tabs/ExpenseRow'
import { FinanceSummaryStrip } from '@src/features/ledger/tabs/FinanceSummaryStrip'
import { AuthenticatedBlobSheet } from '@src/features/shared/AuthenticatedBlobSheet'
import { InlineAlert } from '@src/features/shared/InlineAlert'

export function SocietyFinancesPanel({ active }: { active: boolean }) {
  const { t } = useTranslation()
  const { ledger } = useAppServices()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [summary, setSummary] = useState({
    collected: 0,
    expenses: 0,
    net: 0,
  })
  const [rows, setRows] = useState<SocietyExpense[]>([])
  const [previewId, setPreviewId] = useState<string | null>(null)

  const fetchReceipt = useCallback(
    () => ledger.fetchReceiptBlob(previewId ?? ''),
    [ledger, previewId],
  )
  const resourceKey = useMemo(() => previewId, [previewId])

  const refresh = useCallback(async () => {
    if (!active) return
    try {
      const [sum, expenses] = await Promise.all([
        ledger.getSummary(),
        ledger.listExpenses(),
      ])
      setSummary({
        collected: sum.totalCollectedPaise,
        expenses: sum.totalExpensesPaise,
        net: sum.netBalancePaise,
      })
      setRows(expenses)
      setError(null)
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [active, ledger])

  useVisibilityPoll(active, 15_000, refresh)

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
      <FinanceSummaryStrip summary={summary} />
      <div className="flex flex-col gap-3">
        <h2 className="text-base font-semibold">
          {t('accounts.expensesTitle')}
        </h2>
        {rows.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)]">
            {t('accounts.expensesEmpty')}
          </p>
        ) : (
          rows.map((row) => (
            <ExpenseRow
              key={row.id}
              row={row}
              onReceipt={() => setPreviewId(row.id)}
            />
          ))
        )}
      </div>
      <AuthenticatedBlobSheet
        open={Boolean(previewId)}
        title={t('accounts.receiptTitle')}
        resourceKey={resourceKey}
        onClose={() => setPreviewId(null)}
        fetchBlob={fetchReceipt}
      />
    </section>
  )
}
