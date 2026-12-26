import { TactileButton } from '@src/design-system/primitives/TactileButton'
import {
  addDays,
  formatDateKey,
} from '@src/features/amenities/amenitySlotUtils'

export function AmenityDateStrip({
  anchor,
  value,
  onPick,
  dayCount = 7,
}: {
  anchor: Date
  value: string
  onPick: (key: string) => void
  dayCount?: number
}) {
  const days = Array.from({ length: dayCount }, (_, i) => addDays(anchor, i))
  return (
    <div className="scrollbar-none flex snap-x snap-mandatory gap-2 overflow-x-auto pb-1">
      {days.map((d) => {
        const key = formatDateKey(d)
        const label = d.toLocaleDateString(undefined, {
          weekday: 'short',
          day: 'numeric',
        })
        return (
          <div key={key} className="snap-start shrink-0">
            <TactileButton
              variant={value === key ? 'primary' : 'ghost'}
              className="min-h-[var(--touch-target)] px-3"
              onClick={() => onPick(key)}
            >
              {label}
            </TactileButton>
          </div>
        )
      })}
    </div>
  )
}
