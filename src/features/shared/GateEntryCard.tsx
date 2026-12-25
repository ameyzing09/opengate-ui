import { useTranslation } from 'react-i18next'
import type { GateEntry } from '@src/core/api/gateSchemas'
import { EntryTypeBadge } from '@src/features/shared/EntryTypeBadge'
import { formatFlatLabel } from '@src/features/shared/formatFlatLabel'

type GateEntryCardProps = {
  entry: GateEntry
  subtitle?: string
}

export function GateEntryCard({ entry, subtitle }: GateEntryCardProps) {
  const { t } = useTranslation()
  const title =
    entry.deliveryPartner != null
      ? t(`delivery.${entry.deliveryPartner}`)
      : (entry.visitorName ?? '—')
  return (
    <article className="rounded-2xl bg-[var(--bg-surface)] p-4 shadow-sm">
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <EntryTypeBadge type={entry.entryType} />
        {entry.isOfflineCaptured ? (
          <span className="text-xs text-[var(--warning)]">
            {t('status.queuedOffline')}
          </span>
        ) : null}
      </div>
      <p className="text-base font-semibold">{title}</p>
      <p className="text-sm text-[var(--text-muted)]">
        {formatFlatLabel(entry.wing, entry.flatNumber)}
      </p>
      {subtitle ? (
        <p className="mt-1 text-xs text-[var(--text-muted)]">{subtitle}</p>
      ) : null}
    </article>
  )
}
