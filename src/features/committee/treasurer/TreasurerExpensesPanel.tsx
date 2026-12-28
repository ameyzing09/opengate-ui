import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { SocietyExpense } from '@src/core/api/ledgerSchemas'
import { formatInrFromPaise } from '@src/core/ledger/formatInrFromPaise'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useVisibilityPoll } from '@src/app/hooks/useVisibilityPoll'
import { useAppServices } from '@src/app/services/useAppServices'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { LogExpenseSheet } from '@src/features/committee/treasurer/LogExpenseSheet'
import { InlineAlert } from '@src/features/shared/InlineAlert'
import { LoadingLine } from '@src/features/shared/LoadingLine'

export function TreasurerExpensesPanel({ active }: { active: boolean }) {
  const { t } = useTranslation()
  const { ledger } = useAppServices()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [summaryReady, setSummaryReady] = useState(false)
  const [summary, setSummary] = useState({ expenses: 0, net: 0 })
  const [rows, setRows] = useState<SocietyExpense[]>([])
  const [logOpen, setLogOpen] = useState(false)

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
          {t('accounts.expensesEmpty')}
        </p>
      ) : null}
      {rows.map((row) => (
        <article
          key={row.id}
          className="rounded-2xl bg-[var(--bg-surface)] p-4"
        >
          <p className="font-medium">{row.title}</p>
          <p className="text-sm text-[var(--text-muted)]">
            {formatInrFromPaise(row.amountPaise)} · {row.expenseDate}
          </p>
        </article>
      ))}
      <LogExpenseSheet
        open={logOpen}
        onClose={() => setLogOpen(false)}
        onSaved={() => void refresh()}
      />
    </section>
  )
}
