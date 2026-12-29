import { useTranslation } from 'react-i18next'
import type { GateEntry } from '@src/core/api/gateSchemas'
import { Badge, type BadgeTone } from '@src/design-system/primitives/Badge'
import { GateEntrySummary } from '@src/features/shared/GateEntrySummary'

const STATUS_TONE: Record<GateEntry['status'], BadgeTone> = {
  PENDING: 'warning',
  APPROVED: 'success',
  DENIED: 'danger',
  LEAVE_AT_GATE: 'accent',
  EXPIRED: 'neutral',
}

type GateEntryCardProps = {
  entry: GateEntry
  subtitle?: string
}

export function GateEntryCard({ entry, subtitle }: GateEntryCardProps) {
  const { t } = useTranslation()
  return (
    <article className="rounded-2xl bg-[var(--bg-surface)] p-4 shadow-sm">
      <GateEntrySummary
        entry={entry}
        badges={
          <>
            <Badge tone={STATUS_TONE[entry.status]}>
              {t(`entryStatus.${entry.status}`)}
            </Badge>
            {entry.isOfflineCaptured ? (
              <Badge tone="warning">{t('status.queuedOffline')}</Badge>
            ) : null}
          </>
        }
      />
      {subtitle ? (
        <p className="mt-2 text-xs text-[var(--text-muted)]">{subtitle}</p>
      ) : null}
    </article>
  )
}
