import { User } from 'lucide-react'
import { PillInput } from '@src/design-system/primitives/PillInput'
import { useTranslation } from 'react-i18next'

export function DailyHelpQuickField({
  value,
  onChange,
}: {
  value: string
  onChange: (v: string) => void
}) {
  const { t } = useTranslation()
  return (
    <div className="flex flex-col gap-2">
      <PillInput
        icon={User}
        className="og-input text-sm"
        placeholder={t('gate.dailyHelpStaffName')}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      <p className="text-xs text-[var(--text-muted)]">
        {t('gate.dailyHelpPinHint', {
          tools: t('nav.tools'),
          dailyHelp: t('nav.dailyHelp'),
        })}
      </p>
    </div>
  )
}
