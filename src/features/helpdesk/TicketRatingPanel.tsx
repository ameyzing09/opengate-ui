import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { HelpdeskTicket } from '@src/core/api/helpdeskSchemas'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useAppServices } from '@src/app/services/useAppServices'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { TicketPhotoThumb } from '@src/features/helpdesk/TicketPhotoThumb'
import { TicketStarRow } from '@src/features/helpdesk/TicketStarRow'
import { InlineAlert } from '@src/features/shared/InlineAlert'

type Props = { ticket: HelpdeskTicket; onRated: () => void }

export function TicketRatingPanel({ ticket, onRated }: Props) {
  const { t } = useTranslation()
  const { helpdesk } = useAppServices()
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const submit = async () => {
    if (rating < 1) return
    setSaving(true)
    setError(null)
    try {
      await helpdesk.rate(ticket.id, {
        rating,
        ratingComment: comment.trim() || undefined,
      })
      onRated()
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="sticky bottom-0 flex flex-col gap-2 rounded-2xl bg-[var(--bg-surface)] p-3">
      {ticket.resolutionNote ? (
        <p className="text-sm">{ticket.resolutionNote}</p>
      ) : null}
      {ticket.hasResolutionPhoto ? (
        <TicketPhotoThumb ticketId={ticket.id} kind="resolution" />
      ) : null}
      <p className="text-sm font-medium">{t('helpdesk.ratePrompt')}</p>
      <TicketStarRow value={rating} onPick={setRating} />
      <textarea
        className="min-h-20 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
        placeholder={t('helpdesk.rateComment')}
        value={comment}
        onChange={(e) => setComment(e.target.value)}
      />
      {error ? (
        <InlineAlert message={error} onRetry={() => void submit()} />
      ) : null}
      <TactileButton
        loading={saving}
        disabled={rating < 1}
        onClick={() => void submit()}
      >
        {t('helpdesk.submitRating')}
      </TactileButton>
    </div>
  )
}
