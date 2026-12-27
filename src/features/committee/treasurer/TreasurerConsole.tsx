import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { MeResponse } from '@src/core/api/authSchemas'
import { SegmentedControl } from '@src/design-system/primitives/SegmentedControl'
import { StableTabPanels } from '@src/design-system/primitives/StableTabPanels'
import { TreasurerBillingPanel } from '@src/features/committee/treasurer/TreasurerBillingPanel'
import { TreasurerDefaultersPanel } from '@src/features/committee/treasurer/TreasurerDefaultersPanel'
import { TreasurerExpensesPanel } from '@src/features/committee/treasurer/TreasurerExpensesPanel'
import { TreasurerVaultAmcPanel } from '@src/features/committee/treasurer/TreasurerVaultAmcPanel'

type TreasurerTab = 'billing' | 'expenses' | 'defaulters' | 'vault'

export function TreasurerConsole({ role }: { role: MeResponse['role'] }) {
  const { t } = useTranslation()
  const [tab, setTab] = useState<TreasurerTab>('billing')

  const options = useMemo((): { id: TreasurerTab; label: string }[] => {
    const base: { id: TreasurerTab; label: string }[] = [
      { id: 'billing', label: t('treasurer.tabs.billing') },
      { id: 'expenses', label: t('treasurer.tabs.expenses') },
    ]
    if (role === 'TREASURER') {
      base.push({
        id: 'defaulters',
        label: t('treasurer.tabs.defaulters'),
      })
    }
    base.push({ id: 'vault', label: t('treasurer.tabs.vault') })
    return base
  }, [role, t])

  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-base font-semibold">{t('treasurer.title')}</h2>
      <SegmentedControl
        value={tab}
        options={options}
        onChange={setTab}
        aria-label={t('treasurer.tabsAria')}
      />
      <StableTabPanels
        active={tab}
        panels={[
          {
            id: 'billing',
            children: <TreasurerBillingPanel active={tab === 'billing'} />,
          },
          {
            id: 'expenses',
            children: <TreasurerExpensesPanel active={tab === 'expenses'} />,
          },
          {
            id: 'defaulters',
            children:
              role === 'TREASURER' ? (
                <TreasurerDefaultersPanel active={tab === 'defaulters'} />
              ) : (
                <p className="text-sm text-[var(--text-muted)]" />
              ),
          },
          {
            id: 'vault',
            children: <TreasurerVaultAmcPanel active={tab === 'vault'} />,
          },
        ]}
      />
    </section>
  )
}
