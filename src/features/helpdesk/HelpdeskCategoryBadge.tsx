import { useTranslation } from 'react-i18next'
import type { HelpdeskCategory } from '@src/core/api/helpdeskSchemas'
import { Badge } from '@src/design-system/primitives/Badge'

export function HelpdeskCategoryBadge({
  category,
}: {
  category: HelpdeskCategory
}) {
  const { t } = useTranslation()
  return <Badge tone="neutral">{t(`helpdesk.category.${category}`)}</Badge>
}
