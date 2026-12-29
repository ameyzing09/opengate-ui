import { Baby, Package, UserCheck, UserRound } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { GateEntry } from '@src/core/api/gateSchemas'
import { IconBadge } from '@src/design-system/primitives/IconBadge'
import { EntryPhotoThumb } from '@src/features/resident/components/EntryPhotoThumb'
import { EntryTypeBadge } from '@src/features/shared/EntryTypeBadge'
import { formatFlatLabel } from '@src/features/shared/formatFlatLabel'

const ANCHOR = {
  VISITOR: { icon: UserRound, tone: 'sky' },
  DELIVERY: { icon: Package, tone: 'amber' },
  DAILY_HELP: { icon: UserCheck, tone: 'teal' },
  CHILD_EXIT: { icon: Baby, tone: 'rose' },
} as const

function formatEntryTime(iso: string): string {
  const at = new Date(iso)
  const today = at.toDateString() === new Date().toDateString()
  return at.toLocaleString(undefined, {
    ...(today ? {} : { day: 'numeric', month: 'short' }),
    hour: 'numeric',
    minute: '2-digit',
  })
}

type Props = { entry: GateEntry; badges?: ReactNode }

/** Shared header for gate feed and resident alert cards. */
export function GateEntrySummary({ entry, badges }: Props) {
  const { t } = useTranslation()
  const title =
    entry.deliveryPartner != null
      ? t(`delivery.${entry.deliveryPartner}`)
      : (entry.visitorName ?? '—')
  // Locally queued entries reuse the idempotency key until the API stores them.
  const stored = entry.id !== entry.clientIdempotencyKey

  return (
    <div className="flex flex-wrap items-start gap-3">
      <IconBadge {...ANCHOR[entry.entryType]} />
      <div className="flex min-w-0 flex-1 basis-32 flex-col gap-1">
        <p className="text-base leading-snug font-bold break-words">{title}</p>
        <p className="flex flex-wrap gap-x-2 text-sm text-[var(--text-muted)] tabular-nums">
          <span className="font-semibold text-[var(--text-primary)]">
            {formatFlatLabel(entry.wing, entry.flatNumber)}
          </span>
          <time dateTime={entry.createdAt}>
            {formatEntryTime(entry.createdAt)}
          </time>
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <EntryTypeBadge type={entry.entryType} />
          {badges}
        </div>
      </div>
      {entry.hasPhoto && stored ? <EntryPhotoThumb entryId={entry.id} /> : null}
    </div>
  )
}
