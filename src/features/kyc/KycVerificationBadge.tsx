import type { KycVerificationStatus } from '@src/core/api/kycSchemas'
import type { BadgeTone } from '@src/design-system/primitives/Badge'
import { Badge } from '@src/design-system/primitives/Badge'
import { useTranslation } from 'react-i18next'

const tone: Record<KycVerificationStatus, BadgeTone> = {
  VERIFIED: 'success',
  PENDING: 'warning',
  REJECTED: 'danger',
}

export function KycVerificationBadge({
  status,
}: {
  status: KycVerificationStatus
}) {
  const { t } = useTranslation()
  return <Badge tone={tone[status]}>{t(`kyc.status.${status}`)}</Badge>
}
