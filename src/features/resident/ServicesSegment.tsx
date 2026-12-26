import { useTranslation } from 'react-i18next'
import { SegmentedControl } from '@src/design-system/primitives/SegmentedControl'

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
    <SegmentedControl
      value={value}
      onChange={onChange}
      aria-label={t('services.title')}
      options={tabs.map((id) => ({
        id,
        label: t(`services.segment.${id}`),
      }))}
    />
  )
}
