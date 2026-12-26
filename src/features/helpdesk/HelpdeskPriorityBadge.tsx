import { useTranslation } from 'react-i18next'
import type { HelpdeskPriority } from '@src/core/api/helpdeskSchemas'

export function HelpdeskPriorityBadge({
  priority,
}: {
  priority: HelpdeskPriority
}) {
  const { t } = useTranslation()
  return (
    <span className="rounded-full border border-[var(--border-subtle)] px-2 py-0.5 text-xs">
      {t(`helpdesk.priority.${priority}`)}
    </span>
  )
}
