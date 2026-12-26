import { useTranslation } from 'react-i18next'
import type { HelpdeskPriority } from '@src/core/api/helpdeskSchemas'

const tone: Record<HelpdeskPriority, string> = {
  HIGH: 'border-[var(--danger)] bg-[color-mix(in_oklab,var(--danger)_18%,transparent)] text-[var(--danger)]',
  MEDIUM:
    'border-[var(--warning)] bg-[color-mix(in_oklab,var(--warning)_18%,transparent)] text-[var(--warning)]',
  LOW: 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-muted)]',
}

export function HelpdeskPriorityBadge({
  priority,
}: {
  priority: HelpdeskPriority
}) {
  const { t } = useTranslation()
  return (
    <span
      className={`rounded-full px-2 py-0.5 text-xs font-medium ${tone[priority]}`}
    >
      {t(`helpdesk.priority.${priority}`)}
    </span>
  )
}
