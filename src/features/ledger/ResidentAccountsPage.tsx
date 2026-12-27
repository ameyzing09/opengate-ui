import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { AppShell } from '@src/design-system/primitives/AppShell'
import { SegmentedControl } from '@src/design-system/primitives/SegmentedControl'
import { StableTabPanels } from '@src/design-system/primitives/StableTabPanels'
import { MyDuesPanel } from '@src/features/ledger/tabs/MyDuesPanel'
import { SocietyFinancesPanel } from '@src/features/ledger/tabs/SocietyFinancesPanel'
import { SocietyDocsPanel } from '@src/features/handover/SocietyDocsPanel'

type AccountsTab = 'dues' | 'finances' | 'docs'

export default function ResidentAccountsPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [tab, setTab] = useState<AccountsTab>('dues')

  const options = useMemo(
    () => [
      { id: 'dues' as const, label: t('accounts.tabs.dues') },
      { id: 'finances' as const, label: t('accounts.tabs.finances') },
      { id: 'docs' as const, label: t('accounts.tabs.docs') },
    ],
    [t],
  )

  return (
    <AppShell
      title={t('accounts.title')}
      backLabel={t('accounts.back')}
      onBack={() => navigate('/home')}
      showVersion
    >
      <div className="flex flex-col gap-4">
        <SegmentedControl
          value={tab}
          options={options}
          onChange={setTab}
          aria-label={t('accounts.tabsAria')}
        />
        <StableTabPanels
          active={tab}
          panels={[
            { id: 'dues', children: <MyDuesPanel active={tab === 'dues'} /> },
            {
              id: 'finances',
              children: <SocietyFinancesPanel active={tab === 'finances'} />,
            },
            {
              id: 'docs',
              children: <SocietyDocsPanel active={tab === 'docs'} />,
            },
          ]}
        />
      </div>
    </AppShell>
  )
}
