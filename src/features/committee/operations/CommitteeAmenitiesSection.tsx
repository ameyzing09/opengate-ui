import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { Amenity } from '@src/core/api/amenitySchemas'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useVisibilityPoll } from '@src/app/hooks/useVisibilityPoll'
import { useAppServices } from '@src/app/services/useAppServices'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { CommitteeAmenityBookingsSheet } from '@src/features/committee/operations/CommitteeAmenityBookingsSheet'
import { CommitteeAmenityRow } from '@src/features/committee/operations/CommitteeAmenityRow'
import { CreateAmenitySheet } from '@src/features/committee/operations/CreateAmenitySheet'
import { InlineAlert } from '@src/features/shared/InlineAlert'
import { SkeletonList } from '@src/design-system/primitives/Skeleton'

type Props = { active: boolean }

export function CommitteeAmenitiesSection({ active }: Props) {
  const { t } = useTranslation()
  const { amenities } = useAppServices()
  const [items, setItems] = useState<Amenity[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [addOpen, setAddOpen] = useState(false)
  const [bookingsFor, setBookingsFor] = useState<Amenity | null>(null)

  const refresh = useCallback(async () => {
    if (!active) return
    try {
      setItems(await amenities.list(true))
      setError(null)
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [active, amenities])

  useVisibilityPoll(active, 12000, refresh)

  const toggle = async (amenity: Amenity) => {
    try {
      await amenities.update(amenity.id, { isActive: !amenity.isActive })
      await refresh()
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    }
  }

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-base font-semibold">{t('amenities.adminTitle')}</h2>
      <TactileButton onClick={() => setAddOpen(true)}>
        {t('amenities.addCta')}
      </TactileButton>
      {loading ? <SkeletonList variant="card" /> : null}
      {error ? (
        <InlineAlert
          message={error}
          onRetry={() => {
            setLoading(true)
            void refresh()
          }}
        />
      ) : null}
      {items.map((a) => (
        <CommitteeAmenityRow
          key={a.id}
          amenity={a}
          onToggle={() => void toggle(a)}
          onViewBookings={() => setBookingsFor(a)}
        />
      ))}
      <CreateAmenitySheet
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onCreated={() => void refresh()}
      />
      <CommitteeAmenityBookingsSheet
        amenity={bookingsFor}
        onClose={() => setBookingsFor(null)}
      />
    </section>
  )
}
