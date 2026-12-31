import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { CreatedGuard } from '@src/core/api/onboardingSchemas'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { CreateGuardSheet } from '@src/features/onboarding/committee/CreateGuardSheet'
import { GuardProvisionQrSheet } from '@src/features/onboarding/committee/GuardProvisionQrSheet'

type Props = { onChanged: () => void }

export function OnboardingGuardsPanel({ onChanged }: Props) {
  const { t } = useTranslation()
  const [guards, setGuards] = useState<CreatedGuard[]>([])
  const [createOpen, setCreateOpen] = useState(false)
  const [qrGuard, setQrGuard] = useState<CreatedGuard | null>(null)

  const onCreated = (guard: CreatedGuard) => {
    setGuards((prev) => [...prev, guard])
    onChanged()
  }

  return (
    <section className="flex flex-col gap-3">
      <TactileButton
        type="button"
        variant="primary"
        onClick={() => setCreateOpen(true)}
      >
        {t('onboarding.guards.add')}
      </TactileButton>
      {guards.length === 0 ? (
        <p className="text-sm text-[var(--text-muted)]">
          {t('onboarding.guards.empty')}
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {guards.map((guard) => (
            <li
              key={guard.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[var(--bg-surface)] p-3"
            >
              <span className="font-semibold">{guard.displayName}</span>
              <TactileButton
                type="button"
                variant="ghost"
                onClick={() => setQrGuard(guard)}
              >
                {t('onboarding.guards.showQr')}
              </TactileButton>
            </li>
          ))}
        </ul>
      )}
      <CreateGuardSheet
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={onCreated}
      />
      <GuardProvisionQrSheet
        open={qrGuard !== null}
        guardId={qrGuard?.id ?? null}
        guardName={qrGuard?.displayName ?? ''}
        onClose={() => setQrGuard(null)}
      />
    </section>
  )
}
