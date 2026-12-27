import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { AppShell } from '@src/design-system/primitives/AppShell'
import { SegmentedControl } from '@src/design-system/primitives/SegmentedControl'
import { StableTabPanels } from '@src/design-system/primitives/StableTabPanels'
import { FamilyFlatPanel } from '@src/features/directory/FamilyFlatPanel'
import { TenantKycPanel } from '@src/features/kyc/TenantKycPanel'

type Tab = 'family' | 'kyc'

export default function MyFlatKycPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [tab, setTab] = useState<Tab>('family')
  const options = useMemo(
    () => [
      { id: 'family' as const, label: t('flatKyc.tabFamily') },
      { id: 'kyc' as const, label: t('flatKyc.tabKyc') },
    ],
    [t],
  )

  return (
    <AppShell
      title={t('flatKyc.title')}
      backLabel={t('flatKyc.back')}
      onBack={() => navigate(-1)}
      showVersion
    >
      <div className="flex flex-col gap-4">
        <SegmentedControl
          value={tab}
          options={options}
          aria-label={t('flatKyc.segment')}
          onChange={setTab}
        />
        <StableTabPanels
          active={tab}
          panels={[
            {
              id: 'family',
              children: <FamilyFlatPanel active={tab === 'family'} />,
            },
            { id: 'kyc', children: <TenantKycPanel active={tab === 'kyc'} /> },
          ]}
        />
      </div>
    </AppShell>
  )
}
