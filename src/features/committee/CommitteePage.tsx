import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AppShell } from '@src/design-system/primitives/AppShell'
import { BottomNav } from '@src/design-system/primitives/BottomNav'
import { useAppServices } from '@src/app/services/useAppServices'
import { AuditLogTab } from '@src/features/committee/AuditLogTab'
import { CommitteeDirectoryTab } from '@src/features/committee/CommitteeDirectoryTab'
import { CommitteeOverviewTab } from '@src/features/committee/CommitteeOverviewTab'
import { TreasurerConsole } from '@src/features/committee/treasurer/TreasurerConsole'
import { CommitteePublisherTab } from '@src/features/committee/CommitteePublisherTab'
import { CommitteeOperationsTab } from '@src/features/committee/CommitteeOperationsTab'
import { CommitteeOnboardingLauncher } from '@src/features/committee/CommitteeOnboardingLauncher'
import { committeeNavItems } from '@src/features/committee/committeeNav'

export default function CommitteePage() {
  const { t } = useTranslation()
  const { auth } = useAppServices()
  const role = auth.getRole() ?? 'TREASURER'
  const nav = useMemo(() => committeeNavItems(role, t), [role, t])
  const [tab, setTab] = useState(nav[0]?.id ?? 'overview')
  const showOnboardingLauncher = role === 'CHAIRMAN' || role === 'SECRETARY'

  return (
    <AppShell
      header={<h1 className="text-lg font-semibold">{t('committee.title')}</h1>}
      footer={
        <BottomNav
          items={nav}
          activeId={tab}
          showFab={false}
          onSelect={setTab}
        />
      }
    >
      <div className="flex flex-col gap-4">
        {showOnboardingLauncher ? <CommitteeOnboardingLauncher /> : null}
        {tab === 'audit' ? <AuditLogTab active={tab === 'audit'} /> : null}
        {tab === 'publish' ? (
          <CommitteePublisherTab
            active={tab === 'publish'}
            allowEmergency={role === 'CHAIRMAN'}
          />
        ) : null}
        {tab === 'directory' ? (
          <CommitteeDirectoryTab active={tab === 'directory'} />
        ) : null}
        {tab === 'operations' ? (
          <CommitteeOperationsTab active={tab === 'operations'} role={role} />
        ) : null}
        {tab === 'overview' && role === 'TREASURER' ? (
          <TreasurerConsole role={role} />
        ) : null}
        {tab === 'overview' && role !== 'TREASURER' ? (
          <CommitteeOverviewTab />
        ) : null}
      </div>
    </AppShell>
  )
}
