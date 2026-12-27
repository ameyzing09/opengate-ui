import { useTranslation } from 'react-i18next'
import { TactileButton } from '@src/design-system/primitives/TactileButton'

export type OpsSection = 'helpdesk' | 'amenities'

export function OperationsSegment({
  value,
  onChange,
}: {
  value: OpsSection
  onChange: (s: OpsSection) => void
}) {
  const { t } = useTranslation()
  const tabs: OpsSection[] = ['helpdesk', 'amenities']
  return (
    <div className="flex gap-2">
      {tabs.map((id) => (
        <TactileButton
          key={id}
          variant={value === id ? 'primary' : 'ghost'}
          className="min-h-[var(--touch-target)] flex-1"
          onClick={() => onChange(id)}
        >
          {t(`committee.ops.${id}`)}
        </TactileButton>
      ))}
    </div>
  )
}
