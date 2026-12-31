import { useId, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useAppServices } from '@src/app/services/useAppServices'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { BottomSheet } from '@src/design-system/primitives/BottomSheet'
import { PillInput } from '@src/design-system/primitives/PillInput'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { InlineAlert } from '@src/features/shared/InlineAlert'

type Props = {
  open: boolean
  requestId: string | null
  onClose: () => void
  onRejected: () => void
}

export function RejectRequestSheet({
  open,
  requestId,
  onClose,
  onRejected,
}: Props) {
  const { t } = useTranslation()
  const formId = useId()

  return (
    <BottomSheet
      open={open}
      title={t('onboarding.approvals.rejectTitle')}
      onClose={onClose}
      footer={
        open ? (
          <TactileButton variant="primary" type="submit" form={formId}>
            {t('onboarding.approvals.rejectConfirm')}
          </TactileButton>
        ) : null
      }
    >
      {open && requestId ? (
        <RejectForm
          formId={formId}
          requestId={requestId}
          onClose={onClose}
          onRejected={onRejected}
        />
      ) : null}
    </BottomSheet>
  )
}

function RejectForm({
  formId,
  requestId,
  onClose,
  onRejected,
}: {
  formId: string
  requestId: string
  onClose: () => void
  onRejected: () => void
}) {
  const { t } = useTranslation()
  const { onboarding } = useAppServices()
  const [reason, setReason] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (!reason.trim() || pending) return
    setPending(true)
    setError(null)
    try {
      await onboarding.reviewRequest(requestId, {
        decision: 'REJECT',
        rejectionReason: reason.trim(),
      })
      onRejected()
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
        <span>{t('onboarding.approvals.rejectionReason')}</span>
        <PillInput
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          required
        />
      </label>
    </form>
  )
}
