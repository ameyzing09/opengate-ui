import type { OccupancyStatus } from '@src/core/api/directorySchemas'
import type { BadgeTone } from '@src/design-system/primitives/Badge'
import { Badge } from '@src/design-system/primitives/Badge'
import { useTranslation } from 'react-i18next'

const tone: Record<OccupancyStatus, BadgeTone> = {
  OCCUPIED: 'success',
  VACANT: 'neutral',
}

export function OccupancyBadge({ status }: { status: OccupancyStatus }) {
  const { t } = useTranslation()
  return <Badge tone={tone[status]}>{t(`flatKyc.occupancy.${status}`)}</Badge>
}
