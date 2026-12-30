import { useMemo, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { useAppServices } from '@src/app/services/useAppServices'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { AppShell } from '@src/design-system/primitives/AppShell'
import { SegmentedControl } from '@src/design-system/primitives/SegmentedControl'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { LanguagePills } from '@src/features/auth/components/LanguagePills'
import { InlineAlert } from '@src/features/shared/InlineAlert'
import {
  SetupCommitteeStep,
  SetupGatesStep,
  SetupIdentityStep,
} from '@src/features/onboarding/setup/SetupWizardSteps'
import {
  defaultSetupDraft,
  draftToBootstrap,
} from '@src/features/onboarding/setup/setupWizardModel'

type Step = 'identity' | 'committee' | 'gates'

export default function SetupWizardPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { onboarding } = useAppServices()
  const [step, setStep] = useState<Step>('identity')
  const [draft, setDraft] = useState(defaultSetupDraft)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)

  const steps = useMemo(
    () => [
      { id: 'identity' as const, label: t('onboarding.setup.stepIdentity') },
      { id: 'committee' as const, label: t('onboarding.setup.stepCommittee') },
      { id: 'gates' as const, label: t('onboarding.setup.stepGates') },
    ],
    [t],
  )

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (step !== 'gates' || pending) return
    setPending(true)
    setError(null)
    try {
      await onboarding.bootstrap(draftToBootstrap(draft))
      setDone(true)
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
      setPending(false)
    }
  }

  if (done) {
    return (
      <AppShell showAccountControl={false} header={header(t)}>
        <section className="flex flex-col gap-4 rounded-2xl bg-[var(--bg-surface)] p-4">
          <h2 className="text-lg font-semibold">
            {t('onboarding.setup.successTitle')}
          </h2>
          <p className="text-sm text-[var(--text-muted)]">
            {t('onboarding.setup.successBody')}
          </p>
          <TactileButton
            variant="primary"
            onClick={() => navigate('/login', { replace: true })}
          >
            {t('onboarding.setup.goLogin')}
          </TactileButton>
        </section>
      </AppShell>
    )
  }

  return (
    <AppShell showAccountControl={false} header={header(t)}>
      <form
        className="flex flex-col gap-4"
        onSubmit={onSubmit}
        noValidate
        id="setup-wizard"
      >
        <SegmentedControl
          value={step}
          options={steps}
          onChange={setStep}
          aria-label={t('onboarding.setup.title')}
        />
        {error ? <InlineAlert message={error} /> : null}
        {step === 'identity' ? (
          <SetupIdentityStep
            draft={draft}
            onPatch={(patch) => setDraft({ ...draft, ...patch })}
          />
        ) : null}
        {step === 'committee' ? (
          <SetupCommitteeStep
            draft={draft}
            onPatch={(patch) => setDraft({ ...draft, ...patch })}
          />
        ) : null}
        {step === 'gates' ? (
          <SetupGatesStep
            draft={draft}
            onPatch={(patch) => setDraft({ ...draft, ...patch })}
          />
        ) : null}
        <div className="flex flex-wrap gap-3">
          {step !== 'identity' ? (
            <TactileButton
              type="button"
              variant="ghost"
              onClick={() =>
                setStep(step === 'gates' ? 'committee' : 'identity')
              }
            >
              {t('onboarding.setup.back')}
            </TactileButton>
          ) : null}
          {step !== 'gates' ? (
            <TactileButton
              type="button"
              variant="primary"
              onClick={() =>
                setStep(step === 'identity' ? 'committee' : 'gates')
              }
            >
              {t('onboarding.setup.next')}
            </TactileButton>
          ) : (
            <TactileButton variant="primary" type="submit" disabled={pending}>
              {t('onboarding.setup.submit')}
            </TactileButton>
          )}
        </div>
      </form>
    </AppShell>
  )
}

function header(t: (key: string) => string) {
  return (
    <div className="flex w-full items-center justify-between gap-3">
      <h1 className="text-lg font-semibold">{t('onboarding.setup.title')}</h1>
      <LanguagePills />
    </div>
  )
}
