import { Printer } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { Readiness } from '@src/core/api/onboardingSchemas'
import { ProgressRing } from '@src/design-system/primitives/ProgressRing'
import { SurfaceCard } from '@src/design-system/primitives/SurfaceCard'
import { TactileButton } from '@src/design-system/primitives/TactileButton'

type Props = {
  readiness: Readiness
  onPrintPoster: () => void
}

export function OnboardingReadinessCard({ readiness, onPrintPoster }: Props) {
  const { t } = useTranslation()
  const pct =
    readiness.totalFlats > 0
      ? (readiness.activatedFlats / readiness.totalFlats) * 100
      : 0

  return (
    <SurfaceCard className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-4">
        <ProgressRing
          value={pct}
          label={t('onboarding.hub.activationRing')}
          className="size-28"
        >
          <p className="text-lg font-bold tabular-nums">
            {readiness.activatedFlats}
            <span className="text-[var(--text-muted)]">
              /{readiness.totalFlats}
            </span>
          </p>
          <p className="text-xs text-[var(--text-muted)]">
            {t('onboarding.hub.flatsActivated')}
          </p>
        </ProgressRing>
        <ul className="flex min-w-0 flex-1 flex-wrap gap-2">
          <StatChip
            label={t('onboarding.hub.pendingRequests')}
            value={readiness.pendingRequests}
          />
          <StatChip
            label={t('onboarding.hub.activeGuards')}
            value={readiness.activeGuards}
          />
          <StatChip
            label={t('onboarding.hub.dailyHelp')}
            value={readiness.dailyHelpCount}
          />
        </ul>
      </div>
      <TactileButton type="button" variant="ghost" onClick={onPrintPoster}>
        <span className="inline-flex items-center justify-center gap-2">
          <Printer className="size-4" aria-hidden />
          {t('onboarding.hub.printPoster')}
        </span>
      </TactileButton>
    </SurfaceCard>
  )
}

function StatChip({ label, value }: { label: string; value: number }) {
  return (
    <li className="rounded-full bg-[var(--bg-glass)] px-3 py-2 text-sm tabular-nums">
      <span className="font-semibold">{value}</span>
      <span className="ml-1 text-[var(--text-muted)]">{label}</span>
    </li>
  )
}
