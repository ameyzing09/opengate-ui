import type { LeaseAlertSeverity } from '@src/core/api/kycSchemas'
import type { BadgeTone } from '@src/design-system/primitives/Badge'
import { Badge } from '@src/design-system/primitives/Badge'
import { useTranslation } from 'react-i18next'

const tone: Record<LeaseAlertSeverity, BadgeTone> = {
  EXPIRED: 'danger',
  EXPIRING_SOON: 'warning',
}

export function LeaseAlertBadge({
  severity,
  daysRemaining,
}: {
  severity: LeaseAlertSeverity
  daysRemaining: number
}) {
  const { t } = useTranslation()
  const label =
    severity === 'EXPIRING_SOON'
      ? t('kyc.alert.expiringSoon', { days: daysRemaining })
      : t(`kyc.alert.${severity}`)
  return <Badge tone={tone[severity]}>{label}</Badge>
}
