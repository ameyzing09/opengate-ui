import { useTranslation } from 'react-i18next'
import type { HelpdeskPriority } from '@src/core/api/helpdeskSchemas'
import { TactileButton } from '@src/design-system/primitives/TactileButton'

const levels: HelpdeskPriority[] = ['LOW', 'MEDIUM', 'HIGH']

export function HelpdeskPriorityToggle({
  value,
  onPick,
}: {
  value: HelpdeskPriority
  onPick: (p: HelpdeskPriority) => void
}) {
  const { t } = useTranslation()
  return (
    <div className="flex gap-2">
      {levels.map((p) => (
        <TactileButton
          key={p}
          variant={value === p ? 'primary' : 'ghost'}
          className="min-h-[var(--touch-target)] flex-1"
          onClick={() => onPick(p)}
        >
          {t(`helpdesk.priority.${p}`)}
        </TactileButton>
      ))}
    </div>
  )
}
