import { ArrowDownLeft, ArrowUpRight, Wallet } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { formatInrFromPaise } from '@src/core/ledger/formatInrFromPaise'
import { ProgressRing } from '@src/design-system/primitives/ProgressRing'
import {
  financeShares,
  type FinanceSummary,
} from '@src/features/ledger/ledgerRatios'

const METRICS = [
  {
    id: 'collected',
    key: 'accounts.totalCollected',
    tone: 'accent',
    icon: ArrowDownLeft,
    ink: 'text-[var(--tint-teal-fg)]',
  },
  {
    id: 'expenses',
    key: 'accounts.totalExpenses',
    tone: 'warm',
    icon: ArrowUpRight,
    ink: 'text-[var(--tint-peach-fg)]',
  },
  {
    id: 'net',
    key: 'accounts.netBalance',
    tone: 'sky',
    icon: Wallet,
    ink: 'text-[var(--tint-sky-fg)]',
  },
] as const

export function FinanceSummaryStrip({ summary }: { summary: FinanceSummary }) {
  const { t } = useTranslation()
  const shares = financeShares(summary)
  const longest = Math.max(
    ...METRICS.map(({ id }) => formatInrFromPaise(summary[id]).length),
  )
  const amountSize = longest > 9 ? 'text-xs' : 'text-sm'
  return (
    <article className="grid grid-cols-3 gap-2 sm:gap-3">
      {METRICS.map(({ id, key, tone, icon: Icon, ink }) => (
        <div
          key={id}
          className="flex min-w-0 flex-col items-center gap-2 rounded-2xl bg-[var(--bg-surface)] px-1 py-4 text-center [box-shadow:var(--shadow-card)]"
        >
          <ProgressRing
            value={shares[id]}
            tone={summary[id] < 0 ? 'danger' : tone}
            label={t('accounts.gaugeRing', { metric: t(key) })}
            thickness={11}
            className="size-12"
          >
            <Icon className={`size-4 ${ink}`} aria-hidden />
          </ProgressRing>
          <p className="text-xs leading-tight text-[var(--text-muted)]">
            {t(key)}
          </p>
          <Amount
            text={formatInrFromPaise(summary[id])}
            className={amountSize}
          />
        </div>
      ))}
    </article>
  )
}

/** Wraps only before the paise so rupee digits stay together. */
function Amount({ text, className }: { text: string; className: string }) {
  const [rupees, paise] = text.split('.')
  return (
    <p
      className={`mt-auto max-w-full leading-tight font-bold tracking-tight wrap-anywhere tabular-nums sm:text-base ${className}`}
    >
      {rupees}
      {paise ? (
        <>
          <wbr />
          <span className="whitespace-nowrap">.{paise}</span>
        </>
      ) : null}
    </p>
  )
}
