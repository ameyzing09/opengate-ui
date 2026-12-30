import { useTranslation } from 'react-i18next'
import { AppShell } from '@src/design-system/primitives/AppShell'
import { useSafeBack } from '@src/app/useSafeBack'
import { CommitteeOnboardingTab } from '@src/features/onboarding/committee/CommitteeOnboardingTab'

export default function CommitteeOnboardingPage() {
  const { t } = useTranslation()
  const onBack = useSafeBack('/committee')

  return (
    <AppShell
      title={t('onboarding.hub.title')}
      backLabel={t('committee.onboardingBack')}
      onBack={onBack}
    >
      <CommitteeOnboardingTab active />
    </AppShell>
  )
}
