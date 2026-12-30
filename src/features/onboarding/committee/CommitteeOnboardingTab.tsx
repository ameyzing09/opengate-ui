import { useCallback, useState } from 'react'
import { useVisibilityPoll } from '@src/app/hooks/useVisibilityPoll'
import { useTranslation } from 'react-i18next'
import { useAppServices } from '@src/app/services/useAppServices'
import type { Readiness } from '@src/core/api/onboardingSchemas'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { SegmentedControl } from '@src/design-system/primitives/SegmentedControl'
import { SkeletonList } from '@src/design-system/primitives/Skeleton'
import { OnboardingApprovalsPanel } from '@src/features/onboarding/committee/OnboardingApprovalsPanel'
import { OnboardingGuardsPanel } from '@src/features/onboarding/committee/OnboardingGuardsPanel'
import { OnboardingImportPanel } from '@src/features/onboarding/committee/OnboardingImportPanel'
import { OnboardingReadinessCard } from '@src/features/onboarding/committee/OnboardingReadinessCard'
import { OnboardingStructurePanel } from '@src/features/onboarding/committee/OnboardingStructurePanel'
import { LobbyQrPosterSheet } from '@src/features/onboarding/committee/LobbyQrPosterSheet'
import { InlineAlert } from '@src/features/shared/InlineAlert'

type HubTab = 'structure' | 'import' | 'approvals' | 'guards'

type Props = { active: boolean }

export function CommitteeOnboardingTab({ active }: Props) {
  const { t } = useTranslation()
  const { onboarding } = useAppServices()
  const [tab, setTab] = useState<HubTab>('structure')
  const [readiness, setReadiness] = useState<Readiness | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [posterOpen, setPosterOpen] = useState(false)

  const refresh = useCallback(async () => {
    if (!active) return
    setError(null)
    try {
      setReadiness(await onboarding.getReadiness())
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [active, onboarding])

  useVisibilityPoll(active, 30_000, refresh)

  if (!active) return null

  return (
    <div className="flex flex-col gap-4">
      {error ? <InlineAlert message={error} /> : null}
      {loading && !readiness ? (
        <SkeletonList count={3} />
      ) : readiness ? (
        <OnboardingReadinessCard
          readiness={readiness}
          onPrintPoster={() => setPosterOpen(true)}
        />
      ) : null}
      <SegmentedControl
        value={tab}
        options={[
          { id: 'structure', label: t('onboarding.hub.tabStructure') },
          { id: 'import', label: t('onboarding.hub.tabImport') },
          { id: 'approvals', label: t('onboarding.hub.tabApprovals') },
          { id: 'guards', label: t('onboarding.hub.tabGuards') },
        ]}
        onChange={setTab}
        aria-label={t('onboarding.hub.title')}
      />
      {tab === 'structure' ? (
        <OnboardingStructurePanel onCommitted={refresh} />
      ) : null}
      {tab === 'import' ? (
        <OnboardingImportPanel onCommitted={refresh} />
      ) : null}
      {tab === 'approvals' ? (
        <OnboardingApprovalsPanel
          active={active && tab === 'approvals'}
          onChanged={refresh}
        />
      ) : null}
      {tab === 'guards' ? <OnboardingGuardsPanel onChanged={refresh} /> : null}
      <LobbyQrPosterSheet
        open={posterOpen}
        readiness={readiness}
        onClose={() => setPosterOpen(false)}
      />
    </div>
  )
}
