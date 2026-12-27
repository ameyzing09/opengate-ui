import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type {
  HelpdeskCategory,
  HelpdeskPriority,
} from '@src/core/api/helpdeskSchemas'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useAppServices } from '@src/app/services/useAppServices'
import { BottomSheet } from '@src/design-system/primitives/BottomSheet'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { ComplaintPhotoField } from '@src/features/helpdesk/ComplaintPhotoField'
import { HelpdeskCategoryChips } from '@src/features/helpdesk/HelpdeskCategoryChips'
import { HelpdeskFormField } from '@src/features/helpdesk/HelpdeskFormField'
import { HelpdeskPriorityToggle } from '@src/features/helpdesk/HelpdeskPriorityToggle'
import { InlineAlert } from '@src/features/shared/InlineAlert'

type Props = {
  open: boolean
  onClose: () => void
  onCreated: () => void
}

export function RaiseComplaintSheet({ open, onClose, onCreated }: Props) {
  const { t } = useTranslation()
  const { helpdesk } = useAppServices()
  const [category, setCategory] = useState<HelpdeskCategory>('PLUMBING')
  const [priority, setPriority] = useState<HelpdeskPriority>('MEDIUM')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const submit = async () => {
    setSaving(true)
    setError(null)
    try {
      const issuePhotoKey = photoFile
        ? await helpdesk.uploadIssuePhoto(photoFile)
        : undefined
      await helpdesk.create({
        category,
        priority,
        title: title.trim(),
        description: description.trim(),
        issuePhotoKey,
      })
      onCreated()
      onClose()
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  const canSubmit = Boolean(title.trim() && description.trim())

  return (
    <BottomSheet
      open={open}
      title={t('helpdesk.raiseTitle')}
      onClose={onClose}
      footer={
        <TactileButton
          loading={saving}
          disabled={!canSubmit}
          className="w-full"
          onClick={() => void submit()}
        >
          {t('helpdesk.submitComplaint')}
        </TactileButton>
      }
    >
      <div className="flex flex-col gap-3 pb-2">
        {error ? (
          <InlineAlert message={error} onRetry={() => void submit()} />
        ) : null}
        <HelpdeskCategoryChips value={category} onPick={setCategory} />
        <HelpdeskPriorityToggle value={priority} onPick={setPriority} />
        <HelpdeskFormField
          label={t('helpdesk.titleLabel')}
          value={title}
          onChange={setTitle}
        />
        <HelpdeskFormField
          label={t('helpdesk.descriptionLabel')}
          value={description}
          onChange={setDescription}
          multiline
        />
        <ComplaintPhotoField file={photoFile} onPick={setPhotoFile} />
      </div>
    </BottomSheet>
  )
}
