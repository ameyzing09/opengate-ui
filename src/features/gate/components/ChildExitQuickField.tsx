import { User } from 'lucide-react'
import { PillInput } from '@src/design-system/primitives/PillInput'
import { useTranslation } from 'react-i18next'

export function ChildExitQuickField({
  value,
  onChange,
}: {
  value: string
  onChange: (v: string) => void
}) {
  const { t } = useTranslation()
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-[var(--danger)]/30 bg-[var(--danger)]/5 p-3">
      <p className="text-xs text-[var(--danger)]" role="note">
        {t('gate.childExitHelper')}
      </p>
      <PillInput
        icon={User}
        className="og-input text-sm"
        placeholder={t('gate.childGuardianName')}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  )
}
