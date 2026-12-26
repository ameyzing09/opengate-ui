import { AmenityDateJump } from '@src/features/amenities/AmenityDateJump'
import { AmenityDateStrip } from '@src/features/amenities/AmenityDateStrip'

type Props = {
  anchor: Date
  value: string
  maxAdvanceDays: number
  onPick: (key: string) => void
}

export function AmenityDateBar({
  anchor,
  value,
  maxAdvanceDays,
  onPick,
}: Props) {
  const stripDays = Math.min(7, Math.max(1, Math.floor(maxAdvanceDays) + 1))
  return (
    <div className="flex items-center gap-2">
      <div className="min-w-0 flex-1">
        <AmenityDateStrip
          anchor={anchor}
          value={value}
          onPick={onPick}
          dayCount={stripDays}
        />
      </div>
      <AmenityDateJump
        anchor={anchor}
        value={value}
        maxAdvanceDays={maxAdvanceDays}
        onPick={onPick}
      />
    </div>
  )
}
