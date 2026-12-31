import { ChevronRight, Rocket } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { IconBadge } from '@src/design-system/primitives/IconBadge'
import { SurfaceCard } from '@src/design-system/primitives/SurfaceCard'

export function CommitteeOnboardingLauncher() {
  const { t } = useTranslation()
  const navigate = useNavigate()

  return (
    <SurfaceCard
      className="flex w-full items-center gap-3 p-3!"
      onClick={() => navigate('/committee/onboarding')}
    >
      <IconBadge icon={Rocket} tone="teal" size="sm" />
      <span className="min-w-0 flex-1 text-left text-sm font-semibold">
        {t('onboarding.hub.title')}
      </span>
      <ChevronRight
        className="size-5 shrink-0 text-[var(--text-muted)]"
        aria-hidden
      />
    </SurfaceCard>
  )
}
