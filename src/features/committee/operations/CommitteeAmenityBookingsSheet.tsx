import { useCallback, useState } from 'react'
import { useVisibilityPoll } from '@src/app/hooks/useVisibilityPoll'
import { useTranslation } from 'react-i18next'
import type { Amenity } from '@src/core/api/amenitySchemas'
import type { AmenityBooking } from '@src/core/api/amenitySchemas'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useAppServices } from '@src/app/services/useAppServices'
import { BottomSheet } from '@src/design-system/primitives/BottomSheet'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { AmenityDateBar } from '@src/features/amenities/AmenityDateBar'
import {
  formatDateKey,
  formatSlotTime,
} from '@src/features/amenities/amenitySlotUtils'
import { InlineAlert } from '@src/features/shared/InlineAlert'
import { SkeletonList } from '@src/design-system/primitives/Skeleton'

type Props = {
  amenity: Amenity | null
  onClose: () => void
}

export function CommitteeAmenityBookingsSheet({ amenity, onClose }: Props) {
  const { t } = useTranslation()
  const { amenities } = useAppServices()
  const [today] = useState(() => new Date())
  const [dateKey, setDateKey] = useState(formatDateKey(today))
  const [rows, setRows] = useState<AmenityBooking[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadDay = useCallback(
    async (day: string) => {
      if (!amenity) return
      setLoading(true)
      try {
        setRows(await amenities.dayBookings(amenity.id, day))
        setError(null)
      } catch (err: unknown) {
        setError(getApiErrorMessage(err))
      } finally {
        setLoading(false)
      }
    },
    [amenities, amenity],
  )

  const pollDay = useCallback(() => loadDay(dateKey), [dateKey, loadDay])
  useVisibilityPoll(Boolean(amenity), 30_000, pollDay)

  if (!amenity) return null

  return (
    <BottomSheet
      open
      title={t('amenities.adminBookingsTitle', { name: amenity.name })}
      onClose={onClose}
    >
      <AmenityDateBar
        anchor={today}
        value={dateKey}
        maxAdvanceDays={amenity.maxAdvanceDays}
        onPick={setDateKey}
      />
      {loading ? <SkeletonList variant="card" /> : null}
      {error ? (
        <InlineAlert message={error} onRetry={() => void loadDay(dateKey)} />
      ) : null}
      <ul className="flex flex-col gap-2">
        {rows.map((b) => (
          <li
            key={b.id}
            className="flex items-center justify-between rounded-xl bg-[var(--bg-elevated)] p-3 text-sm"
          >
            <span>
              {formatSlotTime(b.startsAt)} – {formatSlotTime(b.endsAt)}
              {b.wing && b.flatNumber ? ` (${b.wing}-${b.flatNumber})` : ''}
            </span>
            {b.status === 'CONFIRMED' ? (
              <TactileButton
                variant="ghost"
                onClick={() =>
                  void amenities
                    .cancelBooking(b.id)
                    .then(() => loadDay(dateKey))
                }
              >
                {t('amenities.cancelBooking')}
              </TactileButton>
            ) : null}
          </li>
        ))}
      </ul>
    </BottomSheet>
  )
}
