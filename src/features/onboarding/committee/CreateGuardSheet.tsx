import { useId, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useAppServices } from '@src/app/services/useAppServices'
import type { CreatedGuard } from '@src/core/api/onboardingSchemas'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { BottomSheet } from '@src/design-system/primitives/BottomSheet'
import { PillInput } from '@src/design-system/primitives/PillInput'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { InlineAlert } from '@src/features/shared/InlineAlert'

type Props = {
  open: boolean
  onClose: () => void
  onCreated: (guard: CreatedGuard) => void
}

export function CreateGuardSheet({ open, onClose, onCreated }: Props) {
  const { t } = useTranslation()
  const formId = useId()
  return (
    <BottomSheet
      open={open}
      title={t('onboarding.guards.createTitle')}
      onClose={onClose}
      footer={
        open ? (
          <TactileButton variant="primary" type="submit" form={formId}>
            {t('onboarding.guards.createConfirm')}
          </TactileButton>
        ) : null
      }
    >
      {open ? (
        <CreateGuardForm
          formId={formId}
          onClose={onClose}
          onCreated={onCreated}
        />
      ) : null}
    </BottomSheet>
  )
}

function CreateGuardForm({
  formId,
  onClose,
  onCreated,
}: {
  formId: string
  onClose: () => void
  onCreated: (guard: CreatedGuard) => void
}) {
  const { t } = useTranslation()
  const { onboarding } = useAppServices()
  const [displayName, setDisplayName] = useState('')
  const [phone, setPhone] = useState('')
  const [pin, setPin] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (pending) return
    setPending(true)
    setError(null)
    try {
      const guard = await onboarding.createGuard({
        displayName: displayName.trim(),
        phone: phone.trim() || undefined,
        pin,
      })
      onCreated(guard)
      onClose()
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    } finally {
      setPending(false)
    }
  }

  return (
    <form id={formId} className="flex flex-col gap-3" onSubmit={onSubmit}>
      {error ? <InlineAlert message={error} /> : null}
      <label className="flex flex-col gap-2 text-sm">
        <span>{t('onboarding.guards.displayName')}</span>
        <PillInput
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          required
        />
      </label>
      <label className="flex flex-col gap-2 text-sm">
        <span>{t('onboarding.guards.phone')}</span>
        <PillInput value={phone} onChange={(e) => setPhone(e.target.value)} />
      </label>
      <label className="flex flex-col gap-2 text-sm">
        <span>{t('onboarding.guards.pin')}</span>
        <PillInput
          inputMode="numeric"
          value={pin}
          onChange={(e) =>
            setPin(e.target.value.replace(/\D/g, '').slice(0, 6))
          }
          required
        />
      </label>
    </form>
  )
}
