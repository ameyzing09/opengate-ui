import { useTranslation } from 'react-i18next'
import type { components } from '@src/generated/api-types'
import { TactileButton } from '@src/design-system/primitives/TactileButton'

type Partner = NonNullable<
  components['schemas']['CreateGateEntryDto']['deliveryPartner']
>

const PARTNERS: Partner[] = ['SWIGGY', 'AMAZON', 'BLINKIT', 'ZOMATO', 'OTHER']

export function DeliveryChips({
  value,
  onPick,
}: {
  value?: Partner
  onPick: (p: Partner) => void
}) {
  const { t } = useTranslation()
  return (
    <div className="scrollbar-none flex snap-x snap-mandatory gap-2 overflow-x-auto">
      {PARTNERS.map((p) => (
        <div key={p} className="snap-start shrink-0">
          <TactileButton
            variant={value === p ? 'primary' : 'ghost'}
            className="min-w-[var(--tap-min)] px-3"
            onClick={() => onPick(p)}
          >
            {t(`delivery.${p}`)}
          </TactileButton>
        </div>
      ))}
    </div>
  )
}
