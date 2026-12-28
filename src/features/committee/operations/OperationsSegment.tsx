import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import type { MeResponse } from '@src/core/api/authSchemas'
import { SegmentedControl } from '@src/design-system/primitives/SegmentedControl'

export type OpsSection = 'helpdesk' | 'amenities' | 'vendors' | 'handover'

export function OperationsSegment({
  role,
  value,
  onChange,
}: {
  role: MeResponse['role']
  value: OpsSection
  onChange: (s: OpsSection) => void
}) {
  const { t } = useTranslation()
  const options = useMemo(() => {
    const base: { id: OpsSection; label: string }[] = [
      { id: 'helpdesk', label: t('committee.ops.helpdesk') },
      { id: 'amenities', label: t('committee.ops.amenities') },
    ]
    if (role === 'CHAIRMAN' || role === 'SECRETARY') {
      base.push(
        { id: 'vendors', label: t('committee.ops.vendors') },
        { id: 'handover', label: t('committee.ops.handover') },
      )
    }
    return base
  }, [role, t])

  return (
    <SegmentedControl
      value={value}
      options={options}
      onChange={onChange}
      aria-label={t('committee.opsAria')}
    />
  )
}
