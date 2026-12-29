import { useCallback, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { Amenity } from '@src/core/api/amenitySchemas'
import type { AmenityBooking } from '@src/core/api/amenitySchemas'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useVisibilityPoll } from '@src/app/hooks/useVisibilityPoll'
import { useAppServices } from '@src/app/services/useAppServices'
import { AmenityDateBar } from '@src/features/amenities/AmenityDateBar'
import { AmenityPillRow } from '@src/features/amenities/AmenityPillRow'
import { AmenitySlotRow } from '@src/features/amenities/AmenitySlotRow'
import {
  buildSlotsForDay,
  formatDateKey,
} from '@src/features/amenities/amenitySlotUtils'
import { BookSlotSheet } from '@src/features/amenities/BookSlotSheet'
import { MyUpcomingBookings } from '@src/features/amenities/MyUpcomingBookings'
import { InlineAlert } from '@src/features/shared/InlineAlert'
import { SkeletonList } from '@src/design-system/primitives/Skeleton'

type Props = { active: boolean }

export function AmenitiesResidentView({ active }: Props) {
  const { t } = useTranslation()
  const { amenities } = useAppServices()
  const [amenityList, setAmenityList] = useState<Amenity[]>([])
  const [bookings, setBookings] = useState<AmenityBooking[]>([])
  const [myBookings, setMyBookings] = useState<AmenityBooking[]>([])
  const [amenityId, setAmenityId] = useState<string>()
  const [today] = useState(() => new Date())
  const [dateKey, setDateKey] = useState(formatDateKey(today))
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [bookSlot, setBookSlot] = useState<{
    startsAt: string
    endsAt: string
  } | null>(null)
  const [mineOpen, setMineOpen] = useState(false)

  const selected = amenityList.find((a) => a.id === amenityId)

  const loadFor = useCallback(
    async (id: string | undefined, day: string) => {
      if (!active) return
      setLoading(true)
      try {
        const list = (await amenities.list()).filter((a) => a.isActive)
        setAmenityList(list)
        const resolvedId = id ?? list[0]?.id
        if (resolvedId && !id) setAmenityId(resolvedId)
        if (resolvedId) {
          const [dayRows, mine] = await Promise.all([
            amenities.dayBookings(resolvedId, day),
            amenities.myFlatBookings(),
          ])
          setBookings(dayRows)
          setMyBookings(mine)
        }
        setError(null)
      } catch (err: unknown) {
        setError(getApiErrorMessage(err))
      } finally {
        setLoading(false)
      }
    },
    [active, amenities],
  )

  const refresh = useCallback(
    () => loadFor(amenityId, dateKey),
    [amenityId, dateKey, loadFor],
  )

  useVisibilityPoll(active, 10000, refresh)

  const slots = useMemo(() => {
    if (!selected) return []
    return buildSlotsForDay(selected, dateKey, bookings)
  }, [bookings, dateKey, selected])

  const cancelBooking = async (bookingId: string) => {
    try {
      await amenities.cancelBooking(bookingId)
      await refresh()
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    }
  }

  return (
    <section className="flex flex-col gap-3">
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
      {!loading && !error ? (
        <>
          <AmenityPillRow
            items={amenityList}
            activeId={amenityId}
            onPick={(id) => {
              setAmenityId(id)
              void loadFor(id, dateKey)
            }}
          />
          {selected ? (
            <AmenityDateBar
              anchor={today}
              value={dateKey}
              maxAdvanceDays={selected.maxAdvanceDays}
              onPick={(key) => {
                setDateKey(key)
                void loadFor(amenityId, key)
              }}
            />
          ) : null}
          <MyUpcomingBookings
            items={myBookings}
            open={mineOpen}
            onToggle={() => setMineOpen((v) => !v)}
            onCancel={(id) => void cancelBooking(id)}
          />
          {slots.length === 0 ? (
            <p className="text-sm text-[var(--text-muted)]">
              {t('amenities.slotsEmpty')}
            </p>
          ) : (
            <div className="flex flex-col gap-3">
              {slots.map((slot) => (
                <AmenitySlotRow
                  key={slot.startsAt}
                  slot={slot}
                  onBook={() => setBookSlot(slot)}
                  onCancelBooking={(id) => void cancelBooking(id)}
                />
              ))}
            </div>
          )}
        </>
      ) : null}
      {amenityId && bookSlot ? (
        <BookSlotSheet
          open
          amenityId={amenityId}
          startsAt={bookSlot.startsAt}
          endsAt={bookSlot.endsAt}
          onClose={() => setBookSlot(null)}
          onBooked={() => {
            setLoading(true)
            void refresh()
          }}
        />
      ) : null}
    </section>
  )
}
