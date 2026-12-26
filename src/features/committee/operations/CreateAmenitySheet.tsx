import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useAppServices } from '@src/app/services/useAppServices'
import { BottomSheet } from '@src/design-system/primitives/BottomSheet'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { HelpdeskFormField } from '@src/features/helpdesk/HelpdeskFormField'
import { InlineAlert } from '@src/features/shared/InlineAlert'

type Props = {
  open: boolean
  onClose: () => void
  onCreated: () => void
}

export function CreateAmenitySheet({ open, onClose, onCreated }: Props) {
  const { t } = useTranslation()
  const { amenities } = useAppServices()
  const [name, setName] = useState('')
  const [openH, setOpenH] = useState('6')
  const [closeH, setCloseH] = useState('22')
  const [slotMin, setSlotMin] = useState('60')
  const [maxHours, setMaxHours] = useState('4')
  const [advanceDays, setAdvanceDays] = useState('30')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const toMinute = (h: string) => Math.round(Number(h) * 60)

  const submit = async () => {
    setSaving(true)
    setError(null)
    try {
      await amenities.create({
        name: name.trim(),
        openMinute: toMinute(openH),
        closeMinute: toMinute(closeH),
        slotDurationMinutes: Number(slotMin),
        maxBookingHours: Number(maxHours),
        maxAdvanceDays: Number(advanceDays),
      })
      onCreated()
      onClose()
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <BottomSheet
      open={open}
      title={t('amenities.addTitle')}
      onClose={onClose}
      footer={
        <TactileButton
          loading={saving}
          disabled={!name.trim()}
          className="w-full"
          onClick={() => void submit()}
        >
          {t('amenities.addAction')}
        </TactileButton>
      }
    >
      <div className="flex flex-col gap-3 pb-2">
        {error ? (
          <InlineAlert message={error} onRetry={() => void submit()} />
        ) : null}
        <HelpdeskFormField
          label={t('amenities.nameLabel')}
          value={name}
          onChange={setName}
        />
        <HelpdeskFormField
          label={t('amenities.openHour')}
          value={openH}
          onChange={setOpenH}
        />
        <HelpdeskFormField
          label={t('amenities.closeHour')}
          value={closeH}
          onChange={setCloseH}
        />
        <HelpdeskFormField
          label={t('amenities.slotMinutes')}
          value={slotMin}
          onChange={setSlotMin}
        />
        <HelpdeskFormField
          label={t('amenities.maxHours')}
          value={maxHours}
          onChange={setMaxHours}
        />
        <HelpdeskFormField
          label={t('amenities.advanceDays')}
          value={advanceDays}
          onChange={setAdvanceDays}
        />
      </div>
    </BottomSheet>
  )
}
