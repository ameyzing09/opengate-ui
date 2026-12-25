import { useTranslation } from 'react-i18next'
import type { GateEntry } from '@src/core/api/gateSchemas'

export function EntryTypeBadge({ type }: { type: GateEntry['entryType'] }) {
  const { t } = useTranslation()
  const urgent = type === 'CHILD_EXIT'
  return (
    <span
      className={`rounded-lg px-2 py-0.5 text-xs font-semibold ${
        urgent
          ? 'bg-[var(--danger)] text-[var(--bg-canvas)]'
          : 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
      }`}
    >
      {t(`entryType.${type}`)}
    </span>
  )
}
