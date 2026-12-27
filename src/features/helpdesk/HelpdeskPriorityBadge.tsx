import { useTranslation } from 'react-i18next'
import type { HelpdeskPriority } from '@src/core/api/helpdeskSchemas'
import type { BadgeTone } from '@src/design-system/primitives/Badge'
import { Badge } from '@src/design-system/primitives/Badge'

const tone: Record<HelpdeskPriority, BadgeTone> = {
  HIGH: 'danger',
  MEDIUM: 'warning',
  LOW: 'neutral',
}

export function HelpdeskPriorityBadge({
  priority,
}: {
  priority: HelpdeskPriority
}) {
  const { t } = useTranslation()
  return (
    <Badge tone={tone[priority]}>{t(`helpdesk.priority.${priority}`)}</Badge>
  )
}
