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
  flatId: string
  onClose: () => void
  onSaved: () => void
}

export function AddEmergencyContactSheet({
  open,
  flatId,
  onClose,
  onSaved,
}: Props) {
  const { t } = useTranslation()
  const { directory } = useAppServices()
  const [contactName, setContactName] = useState('')
  const [relation, setRelation] = useState('')
  const [phone, setPhone] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const submit = async () => {
    setSaving(true)
    setError(null)
    try {
      await directory.addEmergencyContact(flatId, {
        contactName: contactName.trim(),
        relation: relation.trim(),
        phone: phone.trim(),
      })
      onSaved()
      onClose()
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  const ok = Boolean(contactName.trim() && relation.trim() && phone.trim())

  return (
    <BottomSheet
      open={open}
      title={t('flatKyc.addContactTitle')}
      onClose={onClose}
      footer={
        <TactileButton
          loading={saving}
          disabled={!ok}
          onClick={() => void submit()}
        >
          {t('flatKyc.save')}
        </TactileButton>
      }
    >
      <div className="flex flex-col gap-3 pb-4">
        {error ? <InlineAlert message={error} /> : null}
        <HelpdeskFormField
          label={t('flatKyc.contactName')}
          value={contactName}
          onChange={setContactName}
        />
        <HelpdeskFormField
          label={t('flatKyc.contactRelation')}
          value={relation}
          onChange={setRelation}
        />
        <HelpdeskFormField
          label={t('flatKyc.contactPhone')}
          value={phone}
          onChange={setPhone}
        />
      </div>
    </BottomSheet>
  )
}
