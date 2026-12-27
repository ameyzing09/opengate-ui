import { useTranslation } from 'react-i18next'
import type { SlotRow } from '@src/features/amenities/amenitySlotUtils'
import { formatSlotTime } from '@src/features/amenities/amenitySlotUtils'
import { TactileButton } from '@src/design-system/primitives/TactileButton'

type Props = {
  slot: SlotRow
  onBook: () => void
  onCancelBooking: (bookingId: string) => void
}

export function AmenitySlotRow({ slot, onBook, onCancelBooking }: Props) {
  const { t } = useTranslation()
  const label = `${formatSlotTime(slot.startsAt)} – ${formatSlotTime(slot.endsAt)}`
  const booking = slot.booking

  if (!booking) {
    return (
      <button
        type="button"
        className="flex min-h-[var(--touch-target)] items-center justify-between rounded-xl bg-[var(--bg-surface)] px-3"
        onClick={onBook}
      >
        <span>{label}</span>
        <span className="text-sm text-[var(--success)]">
          {t('amenities.available')}
        </span>
      </button>
    )
  }

  if (booking.isOwnFlat) {
    return (
      <div className="flex min-h-[var(--touch-target)] items-center justify-between rounded-xl bg-[var(--bg-surface)] px-3">
        <span>{label}</span>
        <div className="flex items-center gap-2">
          <span className="text-sm text-[var(--accent)]">
            {t('amenities.yourBooking')}
          </span>
          <TactileButton
            variant="ghost"
            onClick={() => onCancelBooking(booking.id)}
          >
            {t('amenities.cancelBooking')}
          </TactileButton>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-[var(--touch-target)] items-center justify-between rounded-xl bg-[var(--bg-elevated)] px-3">
      <span>{label}</span>
      <span className="text-sm text-[var(--text-muted)]">
        {t('amenities.booked')}
      </span>
    </div>
  )
}
