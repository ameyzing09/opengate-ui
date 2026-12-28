import { useCallback, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { SocietyExpense } from '@src/core/api/ledgerSchemas'
import { formatInrFromPaise } from '@src/core/ledger/formatInrFromPaise'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useVisibilityPoll } from '@src/app/hooks/useVisibilityPoll'
import { useAppServices } from '@src/app/services/useAppServices'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { AuthenticatedBlobSheet } from '@src/features/shared/AuthenticatedBlobSheet'
import { InlineAlert } from '@src/features/shared/InlineAlert'
import { LoadingLine } from '@src/features/shared/LoadingLine'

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
      <SummaryCard t={t} summary={summary} />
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
            <article
              key={row.id}
              className="flex flex-col gap-3 rounded-2xl bg-[var(--bg-surface)] p-4"
            >
              <div className="flex justify-between gap-3">
                <ExpenseTitle row={row} />
                <p className="font-semibold">
                  {formatInrFromPaise(row.amountPaise)}
                </p>
              </div>
              {row.hasReceipt ? (
                <TactileButton
                  variant="ghost"
                  onClick={() => setPreviewId(row.id)}
                >
                  {t('accounts.viewReceipt')}
                </TactileButton>
              ) : null}
            </article>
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

function SummaryCard({
  t,
  summary,
}: {
  t: (k: string) => string
  summary: { collected: number; expenses: number; net: number }
}) {
  const items = [
    { label: t('accounts.totalCollected'), value: summary.collected },
    { label: t('accounts.totalExpenses'), value: summary.expenses },
    { label: t('accounts.netBalance'), value: summary.net },
  ]
  return (
    <article className="grid gap-3 rounded-2xl bg-[var(--bg-surface)] p-4 sm:grid-cols-3">
      {items.map((item) => (
        <div key={item.label}>
          <p className="text-sm text-[var(--text-muted)]">{item.label}</p>
          <p className="text-lg font-semibold">
            {formatInrFromPaise(item.value)}
          </p>
        </div>
      ))}
    </article>
  )
}

function ExpenseTitle({ row }: { row: SocietyExpense }) {
  const { t } = useTranslation()
  return (
    <div>
      <p className="font-medium">{row.title}</p>
      <p className="text-sm text-[var(--text-muted)]">
        {t(`accounts.expenseCategory.${row.category}`)} · {row.expenseDate}
      </p>
    </div>
  )
}
