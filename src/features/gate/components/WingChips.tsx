import { useTranslation } from 'react-i18next'
import { TactileButton } from '@src/design-system/primitives/TactileButton'

type WingChipsProps = {
  wings: string[]
  active?: string
  onSelect: (wing: string | undefined) => void
}

export function WingChips({ wings, active, onSelect }: WingChipsProps) {
  const { t } = useTranslation()
  return (
    <div className="scrollbar-none flex snap-x snap-mandatory gap-2 overflow-x-auto pb-1">
      <div className="snap-start shrink-0">
        <TactileButton
          variant={active ? 'ghost' : 'primary'}
          className="min-w-[var(--touch-target)] px-3"
          onClick={() => onSelect(undefined)}
        >
          {t('gate.allWings')}
        </TactileButton>
      </div>
      {wings.map((wing) => (
        <div key={wing} className="snap-start shrink-0">
          <TactileButton
            variant={active === wing ? 'primary' : 'ghost'}
            className="min-w-[var(--touch-target)] px-3"
            onClick={() => onSelect(wing)}
          >
            {wing}
          </TactileButton>
        </div>
      ))}
    </div>
  )
}
