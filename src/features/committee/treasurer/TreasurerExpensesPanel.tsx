import { useCallback, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { SocietyExpense } from '@src/core/api/ledgerSchemas'
import { formatInrFromPaise } from '@src/core/ledger/formatInrFromPaise'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useVisibilityPoll } from '@src/app/hooks/useVisibilityPoll'
import { useAppServices } from '@src/app/services/useAppServices'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { LogExpenseSheet } from '@src/features/committee/treasurer/LogExpenseSheet'
import { TreasurerExpenseCard } from '@src/features/committee/treasurer/TreasurerExpenseCard'
import { AuthenticatedBlobSheet } from '@src/features/shared/AuthenticatedBlobSheet'
import { InlineAlert } from '@src/features/shared/InlineAlert'
import { SkeletonList } from '@src/design-system/primitives/Skeleton'

export function TreasurerExpensesPanel({ active }: { active: boolean }) {
  const { t } = useTranslation()
  const { ledger } = useAppServices()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [summaryReady, setSummaryReady] = useState(false)
  const [summary, setSummary] = useState({ expenses: 0, net: 0 })
  const [rows, setRows] = useState<SocietyExpense[]>([])
  const [logOpen, setLogOpen] = useState(false)
  const [selectedExpenseId, setSelectedExpenseId] = useState<string | null>(
    null,
  )

  const fetchReceipt = useCallback(
    () => ledger.fetchReceiptBlob(selectedExpenseId ?? ''),
    [ledger, selectedExpenseId],
  )
  const resourceKey = useMemo(() => selectedExpenseId, [selectedExpenseId])

  const refresh = useCallback(async () => {
    if (!active) return
    setSummaryReady(false)
    try {
      const expenses = await ledger.listExpenses()
      setRows(expenses)
      setError(null)
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    }
    try {
      const sum = await ledger.getSummary()
      setSummary({
        expenses: sum.totalExpensesPaise,
        net: sum.netBalancePaise,
      })
      setSummaryReady(true)
    } catch {
      setSummaryReady(false)
    } finally {
      setLoading(false)
    }
  }, [active, ledger])

  useVisibilityPoll(active, 12_000, refresh)

  return (
    <section className="flex flex-col gap-3">
      {!loading && summaryReady ? (
        <article className="rounded-2xl bg-[var(--bg-surface)] p-4">
          <p className="text-sm text-[var(--text-muted)]">
            {t('accounts.totalExpenses')}
          </p>
          <p className="text-lg font-semibold">
            {formatInrFromPaise(summary.expenses)}
          </p>
          <p className="mt-2 text-sm text-[var(--text-muted)]">
            {t('accounts.netBalance')}: {formatInrFromPaise(summary.net)}
          </p>
        </article>
      ) : null}
      <TactileButton variant="primary" onClick={() => setLogOpen(true)}>
        {t('treasurer.logExpense')}
      </TactileButton>
      {loading ? <SkeletonList variant="card" /> : null}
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
          {t('accounts.expensesEmpty')}
        </p>
      ) : null}
      {rows.map((row) => (
        <TreasurerExpenseCard
          key={row.id}
          expense={row}
          onViewReceipt={setSelectedExpenseId}
        />
      ))}
      <LogExpenseSheet
        open={logOpen}
        onClose={() => setLogOpen(false)}
        onSaved={() => void refresh()}
      />
      <AuthenticatedBlobSheet
        open={Boolean(selectedExpenseId)}
        title={t('accounts.receiptTitle')}
        resourceKey={resourceKey}
        showAuditNotice={false}
        onClose={() => setSelectedExpenseId(null)}
        fetchBlob={fetchReceipt}
      />
    </section>
  )
}
