import { useTranslation } from 'react-i18next'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { ComplaintPhotoField } from '@src/features/helpdesk/ComplaintPhotoField'
import { HelpdeskFormField } from '@src/features/helpdesk/HelpdeskFormField'
import { InlineAlert } from '@src/features/shared/InlineAlert'

type Props = {
  assignee: string
  note: string
  photoFile: File | null
  error: string | null
  busy: boolean
  onAssignee: (value: string) => void
  onNote: (value: string) => void
  onPhoto: (file: File | null) => void
  onAssign: () => void
  onEscalate: () => void
}

export function ManageTicketFields(props: Props) {
  const { t } = useTranslation()
  return (
    <div className="flex flex-col gap-3 pb-2">
      {props.error ? (
        <InlineAlert message={props.error} onRetry={props.onAssign} />
      ) : null}
      <HelpdeskFormField
        label={t('helpdesk.assigneeLabel')}
        value={props.assignee}
        onChange={props.onAssignee}
      />
      <TactileButton
        loading={props.busy}
        disabled={!props.assignee.trim()}
        onClick={props.onAssign}
      >
        {t('helpdesk.assignAction')}
      </TactileButton>
      <HelpdeskFormField
        label={t('helpdesk.resolutionNote')}
        value={props.note}
        onChange={props.onNote}
        multiline
      />
      <ComplaintPhotoField file={props.photoFile} onPick={props.onPhoto} />
      <TactileButton
        variant="ghost"
        loading={props.busy}
        disabled={!props.note.trim()}
        onClick={props.onEscalate}
      >
        {t('helpdesk.escalateAction')}
      </TactileButton>
    </div>
  )
}
