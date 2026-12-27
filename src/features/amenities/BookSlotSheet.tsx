import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ApiError } from '@src/core/http/ApiClient'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useAppServices } from '@src/app/services/useAppServices'
import { BottomSheet } from '@src/design-system/primitives/BottomSheet'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { formatSlotTime } from '@src/features/amenities/amenitySlotUtils'
import { InlineAlert } from '@src/features/shared/InlineAlert'

type Props = {
  open: boolean
  amenityId: string
  startsAt: string
  endsAt: string
  onClose: () => void
  onBooked: () => void
}

export function BookSlotSheet({
  open,
  amenityId,
  startsAt,
  endsAt,
  onClose,
  onBooked,
}: Props) {
  const { t } = useTranslation()
  const { amenities } = useAppServices()
  const [purpose, setPurpose] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const confirm = async () => {
    setSaving(true)
    setError(null)
    try {
      await amenities.book(amenityId, {
        startsAt,
        endsAt,
        purpose: purpose.trim() || undefined,
      })
      onBooked()
      onClose()
    } catch (err: unknown) {
      if (err instanceof ApiError && err.status === 409) {
        setError(t('amenities.conflict'))
        onBooked()
      } else {
        setError(getApiErrorMessage(err))
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <BottomSheet
      open={open}
      title={t('amenities.confirmTitle')}
      onClose={onClose}
      footer={
        <TactileButton
          loading={saving}
          className="w-full"
          onClick={() => void confirm()}
        >
          {t('amenities.confirmBooking')}
        </TactileButton>
      }
    >
      <div className="flex flex-col gap-4 pb-2">
        <p className="text-sm font-medium">
          {t('amenities.slotRange', {
            start: formatSlotTime(startsAt),
            end: formatSlotTime(endsAt),
          })}
        </p>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-[var(--text-muted)]">
            {t('amenities.purpose')}
          </span>
          <input
            className="min-h-[var(--touch-target)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3"
            value={purpose}
            onChange={(e) => setPurpose(e.target.value)}
          />
        </label>
        {error ? (
          <InlineAlert message={error} onRetry={() => void confirm()} />
        ) : null}
      </div>
    </BottomSheet>
  )
}
