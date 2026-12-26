import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { DailyHelpGuardPanel } from '@src/features/gate/components/DailyHelpGuardPanel'
import { VehicleLookupPanel } from '@src/features/gate/components/VehicleLookupPanel'

type GuardToolsPanelProps = { active: boolean }

export function GuardToolsPanel({ active }: GuardToolsPanelProps) {
  const [section, setSection] = useState<'help' | 'vehicles'>('help')
  return (
    <div className="flex flex-col gap-4">
      <ToolsSegment section={section} onChange={setSection} />
      {section === 'help' ? (
        <DailyHelpGuardPanel active={active} />
      ) : (
        <VehicleLookupPanel active={active} />
      )}
    </div>
  )
}

function ToolsSegment({
  section,
  onChange,
}: {
  section: 'help' | 'vehicles'
  onChange: (v: 'help' | 'vehicles') => void
}) {
  const { t } = useTranslation()
  const btn = (id: 'help' | 'vehicles', label: string) => (
    <button
      key={id}
      type="button"
      className={`min-h-[var(--touch-target)] flex-1 rounded-xl text-sm font-semibold ${
        section === id
          ? 'bg-[var(--accent)] text-[var(--bg-canvas)]'
          : 'bg-[var(--bg-elevated)] text-[var(--text-muted)]'
      }`}
      onClick={() => onChange(id)}
    >
      {label}
    </button>
  )
  return (
    <div className="flex gap-2" role="tablist">
      {btn('help', t('nav.dailyHelp'))}
      {btn('vehicles', t('nav.vehicles'))}
    </div>
  )
}
