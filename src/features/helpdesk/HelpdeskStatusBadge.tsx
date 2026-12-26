import { useTranslation } from 'react-i18next'
import type { HelpdeskStatus } from '@src/core/api/helpdeskSchemas'
import type { BadgeTone } from '@src/design-system/primitives/Badge'
import { Badge } from '@src/design-system/primitives/Badge'

const tone: Record<HelpdeskStatus, BadgeTone> = {
  CLOSED: 'success',
  RESOLVED: 'success',
  ESCALATED: 'danger',
  IN_PROGRESS: 'warning',
  OPEN: 'accent',
  CANCELLED: 'neutral',
}

export function HelpdeskStatusBadge({ status }: { status: HelpdeskStatus }) {
  const { t } = useTranslation()
  return <Badge tone={tone[status]}>{t(`helpdesk.status.${status}`)}</Badge>
}
