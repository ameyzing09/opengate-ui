import { useTranslation } from 'react-i18next'
import type { HelpdeskStatus } from '@src/core/api/helpdeskSchemas'

const tone: Record<HelpdeskStatus, string> = {
  CLOSED:
    'border-[var(--success)] bg-[color-mix(in_oklab,var(--success)_18%,transparent)] text-[var(--success)]',
  RESOLVED:
    'border-[var(--success)] bg-[color-mix(in_oklab,var(--success)_18%,transparent)] text-[var(--success)]',
  ESCALATED:
    'border-[var(--danger)] bg-[color-mix(in_oklab,var(--danger)_18%,transparent)] text-[var(--danger)]',
  IN_PROGRESS:
    'border-[var(--warning)] bg-[color-mix(in_oklab,var(--warning)_18%,transparent)] text-[var(--warning)]',
  OPEN: 'border-[color-mix(in_oklab,var(--accent)_45%,transparent)] bg-[color-mix(in_oklab,var(--accent)_18%,transparent)] text-[var(--accent)]',
  CANCELLED:
    'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-muted)]',
}

export function HelpdeskStatusBadge({ status }: { status: HelpdeskStatus }) {
  const { t } = useTranslation()
  return (
    <span
      className={`rounded-full px-2 py-0.5 text-xs font-medium ${tone[status]}`}
    >
      {t(`helpdesk.status.${status}`)}
    </span>
  )
}
