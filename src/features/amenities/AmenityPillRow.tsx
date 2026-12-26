import { TactileButton } from '@src/design-system/primitives/TactileButton'
import type { Amenity } from '@src/core/api/amenitySchemas'

export function AmenityPillRow({
  items,
  activeId,
  onPick,
}: {
  items: Amenity[]
  activeId: string | undefined
  onPick: (id: string) => void
}) {
  return (
    <div className="scrollbar-none flex snap-x snap-mandatory gap-2 overflow-x-auto pb-1">
      {items.map((a) => (
        <div key={a.id} className="snap-start shrink-0">
          <TactileButton
            variant={activeId === a.id ? 'primary' : 'ghost'}
            className="min-h-[var(--touch-target)] px-3"
            onClick={() => onPick(a.id)}
          >
            {a.name}
          </TactileButton>
        </div>
      ))}
    </div>
  )
}
