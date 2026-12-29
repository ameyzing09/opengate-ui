import { useTranslation } from 'react-i18next'
import type { GateEntry } from '@src/core/api/gateSchemas'
import { Badge } from '@src/design-system/primitives/Badge'

export function EntryTypeBadge({ type }: { type: GateEntry['entryType'] }) {
  const { t } = useTranslation()
  return (
    <Badge tone={type === 'CHILD_EXIT' ? 'danger' : 'neutral'}>
      {t(`entryType.${type}`)}
    </Badge>
  )
}
