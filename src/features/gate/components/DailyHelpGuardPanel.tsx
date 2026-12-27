import { motion } from 'motion/react'
import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { snappy } from '@src/design-system/motion'
import type {
  AttendanceRecord,
  DailyHelpStaff,
} from '@src/core/api/dailyHelpSchemas'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useAppServices } from '@src/app/services/useAppServices'
import { useVisibilityPoll } from '@src/app/hooks/useVisibilityPoll'
import { formatFlatLabel } from '@src/features/shared/formatFlatLabel'
import { InlineAlert } from '@src/features/shared/InlineAlert'
import { LoadingLine } from '@src/features/shared/LoadingLine'
import { TactileButton } from '@src/design-system/primitives/TactileButton'

type DailyHelpGuardPanelProps = { active: boolean }

export function DailyHelpGuardPanel({ active }: DailyHelpGuardPanelProps) {
  const { t } = useTranslation()
  const { dailyHelp } = useAppServices()
  const [staff, setStaff] = useState<DailyHelpStaff[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [pin, setPin] = useState('')
  const [qrToken, setQrToken] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [lastResult, setLastResult] = useState<{
    record: AttendanceRecord
    staff: DailyHelpStaff
  } | null>(null)

  const refresh = useCallback(async () => {
    try {
      setStaff(await dailyHelp.list())
      setError(null)
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [dailyHelp])

  useVisibilityPoll(active, 12_000, refresh)

  const submit = async () => {
    const token = pin.length === 6 ? pin : qrToken.trim()
    if (token.length < 6) return
    setSubmitting(true)
    setError(null)
    try {
      const record = await dailyHelp.checkInOut({
        pinOrQrToken: token,
        clientIdempotencyKey: crypto.randomUUID(),
      })
      const refreshed = await dailyHelp.list()
      setStaff(refreshed)
      const match = refreshed.find((s) => s.id === record.staffId)
      if (match) setLastResult({ record, staff: match })
      setPin('')
      setQrToken('')
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <LoadingLine />
  if (error && !lastResult) {
    return <InlineAlert message={error} onRetry={() => void refresh()} />
  }

  const onSite = staff.filter((s) => s.currentStatus === 'IN')

  return (
    <div className="flex flex-col gap-4">
      {error ? (
        <InlineAlert message={error} onRetry={() => void submit()} />
      ) : null}
      <PinField pin={pin} onPin={setPin} />
      <label className="flex flex-col gap-1 text-sm">
        <span className="text-[var(--text-muted)]">
          {t('dailyHelp.qrFallback')}
        </span>
        <input
          className="min-h-[var(--touch-target)] rounded-xl bg-[var(--bg-elevated)] px-3"
          value={qrToken}
          onChange={(e) => setQrToken(e.target.value)}
          placeholder={t('dailyHelp.qrPlaceholder')}
        />
      </label>
      <TactileButton loading={submitting} onClick={() => void submit()}>
        {t('dailyHelp.checkInOut')}
      </TactileButton>
      {lastResult ? <CheckInOutCard result={lastResult} /> : null}
      <OnSiteList staff={onSite} />
    </div>
  )
}

function PinField({ pin, onPin }: { pin: string; onPin: (v: string) => void }) {
  const { t } = useTranslation()
  return (
    <label className="flex flex-col gap-1">
      <span className="text-sm text-[var(--text-muted)]">
        {t('dailyHelp.pinLabel')}
      </span>
      <input
        inputMode="numeric"
        pattern="[0-9]*"
        maxLength={6}
        className="min-h-14 rounded-xl bg-[var(--bg-elevated)] px-4 text-center text-2xl tracking-[0.3em]"
        value={pin}
        onChange={(e) => onPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
        aria-label={t('dailyHelp.pinLabel')}
      />
    </label>
  )
}

function CheckInOutCard({
  result,
}: {
  result: { record: AttendanceRecord; staff: DailyHelpStaff }
}) {
  const { t } = useTranslation()
  const { record, staff } = result
  const inDir = record.direction === 'IN'
  return (
    <motion.div
      initial={{ opacity: 0, transform: 'translateY(8px)' }}
      animate={{ opacity: 1, transform: 'translateY(0px)' }}
      transition={snappy}
      className={`rounded-2xl p-4 ${inDir ? 'bg-[var(--success)]/15' : 'bg-[var(--accent)]/15'}`}
      role="status"
    >
      <p className="text-sm font-bold">
        {inDir ? t('dailyHelp.checkedIn') : t('dailyHelp.checkedOut')}
      </p>
      <p className="text-lg font-semibold">{staff.fullName}</p>
      <p className="text-sm text-[var(--text-muted)]">
        {t(`dailyHelp.role.${staff.role}`)}
      </p>
      <p className="mt-1 text-sm">
        {staff.linkedFlats
          .map((f) => formatFlatLabel(f.wing, f.flatNumber))
          .join(', ')}
      </p>
    </motion.div>
  )
}

function OnSiteList({ staff }: { staff: DailyHelpStaff[] }) {
  const { t } = useTranslation()
  if (staff.length === 0) {
    return (
      <p className="text-sm text-[var(--text-muted)]">
        {t('dailyHelp.onSiteEmpty')}
      </p>
    )
  }
  return (
    <section>
      <h3 className="mb-2 text-sm font-semibold">
        {t('dailyHelp.onSiteTitle')}
      </h3>
      <ul className="flex flex-col gap-2">
        {staff.map((s) => (
          <li
            key={s.id}
            className="rounded-xl bg-[var(--bg-surface)] px-3 py-2 text-sm"
          >
            <span className="font-medium">{s.fullName}</span>
            <span className="text-[var(--text-muted)]">
              {' '}
              · {t(`dailyHelp.role.${s.role}`)}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
