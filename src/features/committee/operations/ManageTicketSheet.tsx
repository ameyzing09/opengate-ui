import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { HelpdeskTicket } from '@src/core/api/helpdeskSchemas'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useAppServices } from '@src/app/services/useAppServices'
import { BottomSheet } from '@src/design-system/primitives/BottomSheet'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { ComplaintPhotoField } from '@src/features/helpdesk/ComplaintPhotoField'
import { HelpdeskFormField } from '@src/features/helpdesk/HelpdeskFormField'
import { InlineAlert } from '@src/features/shared/InlineAlert'

type Props = {
  ticket: HelpdeskTicket | null
  onClose: () => void
  onSaved: () => void
}

export function ManageTicketSheet({ ticket, onClose, onSaved }: Props) {
  const { t } = useTranslation()
  const { helpdesk } = useAppServices()
  const [assignee, setAssignee] = useState('')
  const [note, setNote] = useState('')
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  if (!ticket) return null

  const assign = async () => {
    setBusy(true)
    setError(null)
    try {
      await helpdesk.assign(ticket.id, {
        assignedToName: assignee.trim(),
      })
      onSaved()
      onClose()
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const resolve = async (status: 'ESCALATED' | 'RESOLVED') => {
    setBusy(true)
    setError(null)
    try {
      const resolutionPhotoKey = photoFile
        ? await helpdesk.uploadIssuePhoto(photoFile)
        : undefined
      await helpdesk.updateStatus(ticket.id, {
        status,
        resolutionNote: note.trim() || undefined,
        resolutionPhotoKey,
      })
      onSaved()
      onClose()
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <BottomSheet
      open
      title={t('helpdesk.manageTitle', { id: ticket.ticketNumber })}
      onClose={onClose}
      footer={
        <TactileButton
          loading={busy}
          disabled={!note.trim()}
          className="w-full"
          onClick={() => void resolve('RESOLVED')}
        >
          {t('helpdesk.resolveAction')}
        </TactileButton>
      }
    >
      <div className="flex flex-col gap-3 pb-2">
        {error ? (
          <InlineAlert message={error} onRetry={() => void assign()} />
        ) : null}
        <HelpdeskFormField
          label={t('helpdesk.assigneeLabel')}
          value={assignee}
          onChange={setAssignee}
        />
        <TactileButton
          loading={busy}
          disabled={!assignee.trim()}
          onClick={() => void assign()}
        >
          {t('helpdesk.assignAction')}
        </TactileButton>
        <HelpdeskFormField
          label={t('helpdesk.resolutionNote')}
          value={note}
          onChange={setNote}
          multiline
        />
        <ComplaintPhotoField file={photoFile} onPick={setPhotoFile} />
        <TactileButton
          variant="ghost"
          loading={busy}
          disabled={!note.trim()}
          onClick={() => void resolve('ESCALATED')}
        >
          {t('helpdesk.escalateAction')}
        </TactileButton>
      </div>
    </BottomSheet>
  )
}
