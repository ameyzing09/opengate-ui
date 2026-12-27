import { useTranslation } from 'react-i18next'
import {
  bookingDateBounds,
  clampDateKey,
} from '@src/features/amenities/amenitySlotUtils'

type Props = {
  anchor: Date
  value: string
  maxAdvanceDays: number
  onPick: (key: string) => void
}

export function AmenityDateJump({
  anchor,
  value,
  maxAdvanceDays,
  onPick,
}: Props) {
  const { t } = useTranslation()
  const { min, max } = bookingDateBounds(anchor, maxAdvanceDays)
  return (
    <label className="flex shrink-0 flex-col">
      <span className="sr-only">{t('amenities.jumpDate')}</span>
      <input
        type="date"
        min={min}
        max={max}
        value={value}
        className="min-h-[var(--touch-target)] min-w-[var(--touch-target)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 text-sm text-[var(--text-primary)]"
        onChange={(e) => {
          const next = e.target.value
          if (next) onPick(clampDateKey(next, min, max))
        }}
      />
    </label>
  )
}
