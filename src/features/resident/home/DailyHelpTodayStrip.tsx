import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type {
  AttendanceDirection,
  DailyHelpStaff,
} from '@src/core/api/dailyHelpSchemas'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useVisibilityPoll } from '@src/app/hooks/useVisibilityPoll'
import { useAppServices } from '@src/app/services/useAppServices'
import { InlineAlert } from '@src/features/shared/InlineAlert'
import { LoadingLine } from '@src/features/shared/LoadingLine'

type DailyHelpTodayStripProps = { active: boolean }

export function DailyHelpTodayStrip({ active }: DailyHelpTodayStripProps) {
  const { t } = useTranslation()
  const { dailyHelp } = useAppServices()
  const [rows, setRows] = useState<
    {
      staff: DailyHelpStaff
      direction: AttendanceDirection
      recordedAt: string
    }[]
  >([])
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
      <h3 className="mb-3 text-sm font-semibold">
        {t('resident.dailyHelpToday')}
      </h3>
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
          {t('resident.dailyHelpEmpty')}
        </p>
      ) : null}
      {!loading && !error && rows.length > 0 ? (
        <ul className="flex flex-col gap-2">
          {rows.slice(0, 6).map((row) => (
            <li key={`${row.staff.id}-${row.recordedAt}`} className="text-sm">
              <LogLine row={row} />
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  )
}

function LogLine({
  row,
}: {
  row: {
    staff: DailyHelpStaff
    direction: AttendanceDirection
    recordedAt: string
  }
}) {
  const { t } = useTranslation()
  const time = new Date(row.recordedAt).toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  })
  const key =
    row.direction === 'IN'
      ? 'resident.dailyHelpEntered'
      : 'resident.dailyHelpLeft'
  return (
    <span>
      {t(key, {
        name: row.staff.fullName,
        role: t(`dailyHelp.role.${row.staff.role}`),
        time,
      })}
    </span>
  )
}
