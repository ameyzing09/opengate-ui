import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useVisibilityPoll } from '@src/app/hooks/useVisibilityPoll'
import { useAppServices } from '@src/app/services/useAppServices'
import { InlineAlert } from '@src/features/shared/InlineAlert'
import { SkeletonList } from '@src/design-system/primitives/Skeleton'
import {
  DailyHelpActivityRow,
  type DailyHelpActivity,
} from '@src/features/resident/home/DailyHelpActivityRow'

type DailyHelpTodayStripProps = { active: boolean }

export function DailyHelpTodayStrip({ active }: DailyHelpTodayStripProps) {
  const { t } = useTranslation()
  const { dailyHelp } = useAppServices()
  const [rows, setRows] = useState<DailyHelpActivity[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    if (!active) return
    try {
      const staff = await dailyHelp.list()
      const merged = staff.flatMap((s) =>
        (s.todayLogs ?? []).map((log) => ({
          staff: s,
          direction: log.direction,
          recordedAt: log.recordedAt,
        })),
      )
      merged.sort(
        (a, b) =>
          new Date(b.recordedAt).getTime() - new Date(a.recordedAt).getTime(),
      )
      setRows(merged)
      setError(null)
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [active, dailyHelp])

  useVisibilityPoll(active, 10_000, refresh)

  return (
    <section className="rounded-2xl bg-[var(--bg-surface)] p-4">
      <h3 className="mb-3 text-base font-bold tracking-tight">
        {t('resident.dailyHelpToday')}
      </h3>
      {loading ? <SkeletonList count={1} variant="row" /> : null}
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
          {t('resident.dailyHelpEmpty')}
        </p>
      ) : null}
      {!loading && !error && rows.length > 0 ? (
        <ul className="flex flex-col gap-3">
          {rows.slice(0, 6).map((row) => (
            <DailyHelpActivityRow
              key={`${row.staff.id}-${row.recordedAt}`}
              row={row}
            />
          ))}
        </ul>
      ) : null}
    </section>
  )
}
