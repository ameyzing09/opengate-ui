import { useTranslation } from 'react-i18next'
import type { Amenity } from '@src/core/api/amenitySchemas'
import { TactileButton } from '@src/design-system/primitives/TactileButton'

export function CommitteeAmenityRow({
  amenity,
  onToggle,
  onViewBookings,
}: {
  amenity: Amenity
  onToggle: () => void
  onViewBookings: () => void
}) {
  const { t } = useTranslation()
  return (
    <article className="flex flex-col gap-2 rounded-2xl bg-[var(--bg-surface)] p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="font-semibold">{amenity.name}</p>
        <span className="text-xs text-[var(--text-muted)]">
          {amenity.isActive ? t('amenities.active') : t('amenities.inactive')}
        </span>
      </div>
      <div className="flex flex-wrap gap-2">
        <TactileButton variant="ghost" onClick={onToggle}>
          {amenity.isActive
            ? t('amenities.deactivate')
            : t('amenities.activate')}
        </TactileButton>
        <TactileButton variant="ghost" onClick={onViewBookings}>
          {t('amenities.viewBookings')}
        </TactileButton>
      </div>
    </article>
  )
}
