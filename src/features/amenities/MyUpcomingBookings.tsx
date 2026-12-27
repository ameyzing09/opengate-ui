import { useTranslation } from 'react-i18next'
import type { AmenityBooking } from '@src/core/api/amenitySchemas'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { formatSlotTime } from '@src/features/amenities/amenitySlotUtils'

type Props = {
  items: AmenityBooking[]
  open: boolean
  onToggle: () => void
  onCancel: (id: string) => void
}

export function MyUpcomingBookings({ items, open, onToggle, onCancel }: Props) {
  const { t } = useTranslation()
  const upcoming = items.filter((b) => b.status === 'CONFIRMED')
  return (
    <section className="rounded-2xl bg-[var(--bg-surface)] p-3">
      <button
        type="button"
        className="flex min-h-[var(--touch-target)] w-full items-center justify-between text-left font-medium"
        onClick={onToggle}
      >
        {t('amenities.myUpcoming')}
        <span className="text-sm text-[var(--text-muted)]">
          {upcoming.length}
        </span>
      </button>
      {open && upcoming.length > 0 ? (
        <ul className="mt-2 flex flex-col gap-2">
          {upcoming.map((b) => (
            <li
              key={b.id}
              className="flex items-center justify-between gap-2 text-sm"
            >
              <span>
                {formatSlotTime(b.startsAt)} – {formatSlotTime(b.endsAt)}
              </span>
              <TactileButton variant="ghost" onClick={() => onCancel(b.id)}>
                {t('amenities.cancelBooking')}
              </TactileButton>
            </li>
          ))}
        </ul>
      ) : null}
      {open && upcoming.length === 0 ? (
        <p className="mt-2 text-sm text-[var(--text-muted)]">
          {t('amenities.myUpcomingEmpty')}
        </p>
      ) : null}
    </section>
  )
}
