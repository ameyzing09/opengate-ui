import { useTranslation } from 'react-i18next'
import type { HelpdeskCategory } from '@src/core/api/helpdeskSchemas'
import { TactileButton } from '@src/design-system/primitives/TactileButton'

const CATEGORIES: HelpdeskCategory[] = [
  'PLUMBING',
  'ELECTRICAL',
  'LIFT',
  'HOUSEKEEPING',
  'SECURITY',
  'OTHER',
]

type Props = {
  value: HelpdeskCategory
  onPick: (c: HelpdeskCategory) => void
}

export function HelpdeskCategoryChips({ value, onPick }: Props) {
  const { t } = useTranslation()
  return (
    <div className="scrollbar-none flex snap-x snap-mandatory gap-2 overflow-x-auto pb-1">
      {CATEGORIES.map((c) => (
        <div key={c} className="snap-start shrink-0">
          <TactileButton
            variant={value === c ? 'primary' : 'ghost'}
            className="min-h-[var(--touch-target)] px-3"
            onClick={() => onPick(c)}
          >
            {t(`helpdesk.category.${c}`)}
          </TactileButton>
        </div>
      ))}
    </div>
  )
}
