import { useTranslation } from 'react-i18next'
import { TactileButton } from '@src/design-system/primitives/TactileButton'

export type ServicesSection = 'helpdesk' | 'amenities'

export function ServicesSegment({
  value,
  onChange,
}: {
  value: ServicesSection
  onChange: (s: ServicesSection) => void
}) {
  const { t } = useTranslation()
  const tabs: ServicesSection[] = ['helpdesk', 'amenities']
  return (
    <div className="flex gap-2">
      {tabs.map((id) => (
        <TactileButton
          key={id}
          variant={value === id ? 'primary' : 'ghost'}
          className="min-h-[var(--tap-min)] flex-1"
          onClick={() => onChange(id)}
        >
          {t(`services.segment.${id}`)}
        </TactileButton>
      ))}
    </div>
  )
}
