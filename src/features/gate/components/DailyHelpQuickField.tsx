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
      <input
        className="min-h-[var(--touch-target)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 text-sm"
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
