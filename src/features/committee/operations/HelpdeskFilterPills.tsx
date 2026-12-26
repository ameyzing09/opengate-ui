import { useTranslation } from 'react-i18next'
import { TactileButton } from '@src/design-system/primitives/TactileButton'

export type HelpdeskFilter =
  'ALL' | 'OPEN' | 'IN_PROGRESS' | 'ESCALATED' | 'RESOLVED'

const FILTERS: HelpdeskFilter[] = [
  'ALL',
  'OPEN',
  'IN_PROGRESS',
  'ESCALATED',
  'RESOLVED',
]

export function HelpdeskFilterPills({
  value,
  onPick,
}: {
  value: HelpdeskFilter
  onPick: (f: HelpdeskFilter) => void
}) {
  const { t } = useTranslation()
  return (
    <div className="scrollbar-none flex snap-x snap-mandatory gap-2 overflow-x-auto pb-1">
      {FILTERS.map((f) => (
        <div key={f} className="snap-start shrink-0">
          <TactileButton
            variant={value === f ? 'primary' : 'ghost'}
            className="min-h-[var(--touch-target)] px-3"
            onClick={() => onPick(f)}
          >
            {t(`helpdesk.filter.${f}`)}
          </TactileButton>
        </div>
      ))}
    </div>
  )
}
