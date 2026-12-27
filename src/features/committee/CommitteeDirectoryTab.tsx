import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { SegmentedControl } from '@src/design-system/primitives/SegmentedControl'
import { CommitteeFlatsPanel } from '@src/features/committee/directory/CommitteeFlatsPanel'
import { CommitteeKycPanel } from '@src/features/committee/directory/CommitteeKycPanel'
import { CommitteeVehiclesPanel } from '@src/features/committee/directory/CommitteeVehiclesPanel'
import { DailyHelpDirectoryPanel } from '@src/features/committee/directory/DailyHelpDirectoryPanel'

type Section = 'flats' | 'kyc' | 'help' | 'vehicles'

type CommitteeDirectoryTabProps = { active: boolean }

export function CommitteeDirectoryTab({ active }: CommitteeDirectoryTabProps) {
  const { t } = useTranslation()
  const [section, setSection] = useState<Section>('flats')
  const options = useMemo(
    () => [
      { id: 'flats' as const, label: t('committee.flats.tab') },
      { id: 'kyc' as const, label: t('committee.kyc.tab') },
      { id: 'help' as const, label: t('directory.segmentHelp') },
      { id: 'vehicles' as const, label: t('directory.segmentVehicles') },
    ],
    [t],
  )

  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-base font-semibold">{t('directory.title')}</h2>
      <SegmentedControl
        value={section}
        options={options}
        aria-label={t('directory.title')}
        onChange={setSection}
      />
      {section === 'flats' ? <CommitteeFlatsPanel active={active} /> : null}
      {section === 'kyc' ? <CommitteeKycPanel active={active} /> : null}
      {section === 'help' ? <DailyHelpDirectoryPanel active={active} /> : null}
      {section === 'vehicles' ? (
        <CommitteeVehiclesPanel active={active} />
      ) : null}
    </div>
  )
}
