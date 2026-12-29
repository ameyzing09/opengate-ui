import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { DefaulterRow } from '@src/core/api/ledgerSchemas'
import { formatInrFromPaise } from '@src/core/ledger/formatInrFromPaise'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useVisibilityPoll } from '@src/app/hooks/useVisibilityPoll'
import { useAppServices } from '@src/app/services/useAppServices'
import { Badge } from '@src/design-system/primitives/Badge'
import { InlineAlert } from '@src/features/shared/InlineAlert'
import { SkeletonList } from '@src/design-system/primitives/Skeleton'

export function TreasurerDefaultersPanel({ active }: { active: boolean }) {
  const { t } = useTranslation()
  const { ledger } = useAppServices()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [rows, setRows] = useState<DefaulterRow[]>([])

  const refresh = useCallback(async () => {
    if (!active) return
    try {
      setRows(await ledger.listDefaulters())
      setError(null)
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [active, ledger])

  useVisibilityPoll(active, 15_000, refresh)

  if (loading) return <SkeletonList variant="row" />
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
  if (rows.length === 0) {
    return (
      <p className="text-sm text-[var(--text-muted)]">
        {t('treasurer.defaultersEmpty')}
      </p>
    )
  }

  return (
    <section className="flex flex-col gap-3">
      {rows.map((row) => (
        <article
          key={row.flatId}
          className="flex justify-between gap-3 rounded-2xl bg-[var(--bg-surface)] p-4"
        >
          <div>
            <p className="font-medium">
              {row.wing}-{row.flatNumber}
            </p>
            <p className="text-sm text-[var(--text-muted)]">
              {t('treasurer.unpaidCount', { count: row.unpaidBillsCount })}
            </p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <Badge tone="danger">{t('treasurer.defaulterBadge')}</Badge>
            <p className="font-semibold">
              {formatInrFromPaise(row.totalDuePaise)}
            </p>
          </div>
        </article>
      ))}
    </section>
  )
}
