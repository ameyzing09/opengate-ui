import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { BottomSheet } from '@src/design-system/primitives/BottomSheet'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useAppServices } from '@src/app/services/useAppServices'
import { InlineAlert } from '@src/features/shared/InlineAlert'

type CreatePollSheetProps = {
  open: boolean
  onClose: () => void
  onCreated: () => void
}

export function CreatePollSheet({
  open,
  onClose,
  onCreated,
}: CreatePollSheetProps) {
  const { t } = useTranslation()
  const { polls } = useAppServices()
  const [question, setQuestion] = useState('')
  const [options, setOptions] = useState('Yes\nNo')
  const [closesAt, setClosesAt] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async () => {
    if (!question.trim()) return
    const opts = options
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
    if (opts.length < 2) return
    setLoading(true)
    setError(null)
    try {
      await polls.create({
        question: question.trim(),
        options: opts,
        closesAt: new Date(closesAt).toISOString(),
      })
      onCreated()
      onClose()
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <BottomSheet
      open={open}
      title={t('committee.newPoll')}
      onClose={onClose}
      footer={
        <TactileButton
          loading={loading}
          className="w-full"
          onClick={() => void submit()}
        >
          {t('committee.publish')}
        </TactileButton>
      }
    >
      <div className="flex flex-col gap-3 pb-2 text-sm">
        {error ? (
          <InlineAlert message={error} onRetry={() => void submit()} />
        ) : null}
        <input
          className="min-h-[var(--touch-target)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3"
          placeholder={t('committee.pollQuestion')}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
        />
        <textarea
          className="min-h-24 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2"
          placeholder={t('committee.pollOptions')}
          value={options}
          onChange={(e) => setOptions(e.target.value)}
        />
        <input
          type="datetime-local"
          className="min-h-[var(--touch-target)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3"
          value={closesAt}
          onChange={(e) => setClosesAt(e.target.value)}
        />
      </div>
    </BottomSheet>
  )
}
