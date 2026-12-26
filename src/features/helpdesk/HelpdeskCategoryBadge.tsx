import { useTranslation } from 'react-i18next'
import type { HelpdeskCategory } from '@src/core/api/helpdeskSchemas'

const pill =
  'rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-0.5 text-xs text-[var(--text-muted)]'

export function HelpdeskCategoryBadge({
  category,
}: {
  category: HelpdeskCategory
}) {
  const { t } = useTranslation()
  return <span className={pill}>{t(`helpdesk.category.${category}`)}</span>
}
