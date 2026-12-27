import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { KycVerificationStatus } from '@src/core/api/kycSchemas'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useAppServices } from '@src/app/services/useAppServices'
import { BottomSheet } from '@src/design-system/primitives/BottomSheet'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { HelpdeskFormField } from '@src/features/helpdesk/HelpdeskFormField'
import { InlineAlert } from '@src/features/shared/InlineAlert'

type Target =
  | { kind: 'lease'; id: string; title: string }
  | { kind: 'document'; id: string; title: string }
  | null

type Props = {
  open: boolean
  target: Target
  onClose: () => void
  onDone: () => void
}

export function KycReviewSheet({ open, target, onClose, onDone }: Props) {
  const { t } = useTranslation()
  const { kyc } = useAppServices()
  const [note, setNote] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const review = async (status: KycVerificationStatus) => {
    if (!target || status === 'PENDING') return
    if (status === 'REJECTED' && !note.trim()) {
      setError(t('kyc.rejectNoteRequired'))
      return
    }
    setBusy(true)
    setError(null)
    try {
      if (target.kind === 'lease') {
        await kyc.reviewLease(target.id, {
          verificationStatus: status,
          rejectionReason: note.trim() || undefined,
        })
      } else {
        await kyc.reviewDocument(target.id, {
          verificationStatus: status,
          reviewNote: note.trim() || undefined,
        })
      }
      onDone()
      onClose()
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <BottomSheet
      open={open}
      title={target?.title ?? t('kyc.reviewTitle')}
      onClose={onClose}
      footer={
        <div className="flex gap-2">
          <TactileButton
            variant="ghost"
            className="flex-1"
            loading={busy}
            onClick={() => void review('REJECTED')}
          >
            {t('kyc.reject')}
          </TactileButton>
          <TactileButton
            className="flex-1"
            loading={busy}
            onClick={() => void review('VERIFIED')}
          >
            {t('kyc.approve')}
          </TactileButton>
        </div>
      }
    >
      <div className="flex flex-col gap-3 pb-4">
        {error ? <InlineAlert message={error} /> : null}
        <HelpdeskFormField
          label={t('kyc.reviewNote')}
          value={note}
          onChange={setNote}
          multiline
        />
      </div>
    </BottomSheet>
  )
}
