import { useTranslation } from 'react-i18next'
import type { HelpdeskStatus } from '@src/core/api/helpdeskSchemas'

export function HelpdeskStatusBadge({ status }: { status: HelpdeskStatus }) {
  const { t } = useTranslation()
  return (
    <span className="rounded-full bg-[var(--bg-elevated)] px-2 py-0.5 text-xs font-medium">
      {t(`helpdesk.status.${status}`)}
    </span>
  )
}
