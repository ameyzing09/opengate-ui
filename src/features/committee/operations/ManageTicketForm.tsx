import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { HelpdeskTicket } from '@src/core/api/helpdeskSchemas'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useAppServices } from '@src/app/services/useAppServices'
import { BottomSheet } from '@src/design-system/primitives/BottomSheet'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { ManageTicketFields } from '@src/features/committee/operations/ManageTicketFields'

type Props = {
  ticket: HelpdeskTicket
  onClose: () => void
  onSaved: () => void
}

export function ManageTicketForm({ ticket, onClose, onSaved }: Props) {
  const { t } = useTranslation()
  const { helpdesk } = useAppServices()
  const [assignee, setAssignee] = useState(ticket.assignedToName ?? '')
  const [note, setNote] = useState('')
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const assign = async () => {
    setBusy(true)
    setError(null)
    try {
      await helpdesk.assign(ticket.id, { assignedToName: assignee.trim() })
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
      <ManageTicketFields
        assignee={assignee}
        note={note}
        photoFile={photoFile}
        error={error}
        busy={busy}
        onAssignee={setAssignee}
        onNote={setNote}
        onPhoto={setPhotoFile}
        onAssign={() => void assign()}
        onEscalate={() => void resolve('ESCALATED')}
      />
    </BottomSheet>
  )
}
