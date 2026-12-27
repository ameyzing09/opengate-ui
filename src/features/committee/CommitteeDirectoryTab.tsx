import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { CommitteeVehiclesPanel } from '@src/features/committee/directory/CommitteeVehiclesPanel'
import { DailyHelpDirectoryPanel } from '@src/features/committee/directory/DailyHelpDirectoryPanel'

type CommitteeDirectoryTabProps = { active: boolean }

export function CommitteeDirectoryTab({ active }: CommitteeDirectoryTabProps) {
  const { t } = useTranslation()
  const [section, setSection] = useState<'help' | 'vehicles'>('help')
  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-base font-semibold">{t('directory.title')}</h2>
      <div className="flex gap-2" role="tablist">
        <SegBtn
          active={section === 'help'}
          label={t('directory.segmentHelp')}
          onClick={() => setSection('help')}
        />
        <SegBtn
          active={section === 'vehicles'}
          label={t('directory.segmentVehicles')}
          onClick={() => setSection('vehicles')}
        />
      </div>
      {section === 'help' ? (
        <DailyHelpDirectoryPanel active={active} />
      ) : (
        <CommitteeVehiclesPanel active={active} />
      )}
    </div>
  )
}

function SegBtn({
  active,
  label,
  onClick,
}: {
  active: boolean
  label: string
  onClick: () => void
}) {
  return (
    <button
      type="button"
      className={`min-h-[var(--touch-target)] flex-1 rounded-xl text-sm font-semibold ${
        active
          ? 'bg-[var(--accent)] text-[var(--bg-canvas)]'
          : 'bg-[var(--bg-elevated)] text-[var(--text-muted)]'
      }`}
      onClick={onClick}
    >
      {label}
    </button>
  )
}
