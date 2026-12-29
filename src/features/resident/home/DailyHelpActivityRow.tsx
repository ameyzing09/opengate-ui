import { ChevronRight, Clock, UserCheck } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type {
  AttendanceDirection,
  DailyHelpStaff,
} from '@src/core/api/dailyHelpSchemas'
import { IconBadge } from '@src/design-system/primitives/IconBadge'

export type DailyHelpActivity = {
  staff: DailyHelpStaff
  direction: AttendanceDirection
  recordedAt: string
}

const formatTime = (iso: string) =>
  new Date(iso).toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  })

const directionKey = (d: AttendanceDirection) =>
  d === 'IN' ? 'resident.dailyHelpIn' : 'resident.dailyHelpOut'

export function DailyHelpActivityRow({ row }: { row: DailyHelpActivity }) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const { staff, direction } = row
  const arrived = direction === 'IN'
  const role = t(`dailyHelp.role.${staff.role}`)
  const time = formatTime(row.recordedAt)
  const sentence = t(
    arrived ? 'resident.dailyHelpEntered' : 'resident.dailyHelpLeft',
    { name: staff.fullName, role, time },
  )

  return (
    <li>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex min-h-[var(--touch-target)] w-full items-center gap-3 rounded-xl text-left"
      >
        <span className="sr-only">{sentence}</span>
        <IconBadge
          icon={arrived ? UserCheck : Clock}
          tone={arrived ? 'teal' : 'peach'}
        />
        <span aria-hidden className="min-w-0 flex-1">
          <span className="block truncate text-sm font-bold">
            {staff.fullName}
          </span>
          <span className="block text-xs text-[var(--text-muted)]">
            {role} · {t(directionKey(direction))}
          </span>
        </span>
        <span aria-hidden className="flex shrink-0 items-center gap-1">
          <span className="rounded-full bg-[var(--bg-track)] px-2.5 py-1 text-xs font-semibold tabular-nums">
            {time}
          </span>
          <ChevronRight
            className={`size-4 text-[var(--text-muted)] transition-transform motion-reduce:transition-none ${open ? 'rotate-90' : ''}`}
          />
        </span>
      </button>
      {open ? <StaffDay staff={staff} /> : null}
    </li>
  )
}

function StaffDay({ staff }: { staff: DailyHelpStaff }) {
  const { t } = useTranslation()
  const logs = [...(staff.todayLogs ?? [])].sort((a, b) =>
    a.recordedAt.localeCompare(b.recordedAt),
  )
  return (
    <div className="mt-2 flex flex-col gap-2 rounded-xl bg-[var(--bg-track)] p-3 text-xs">
      <p className="font-semibold">
        {t(
          staff.currentStatus === 'IN'
            ? 'resident.dailyHelpInside'
            : 'resident.dailyHelpOutside',
        )}
      </p>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[var(--text-muted)] tabular-nums">
        {logs.map((log) => (
          <li key={`${log.direction}-${log.recordedAt}`}>
            {t(directionKey(log.direction))} {formatTime(log.recordedAt)}
          </li>
        ))}
      </ul>
    </div>
  )
}
