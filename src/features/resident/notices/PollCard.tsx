import { useTranslation } from 'react-i18next'
import type { Poll } from '@src/core/api/communitySchemas'
import { ApiError } from '@src/core/http/ApiClient'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useAppServices } from '@src/app/services/useAppServices'
import { PollOptionBar } from '@src/features/resident/notices/PollOptionBar'
import { InlineAlert } from '@src/features/shared/InlineAlert'
import { useState } from 'react'

type PollCardProps = {
  poll: Poll
  onUpdated: (poll: Poll) => void
}

export function PollCard({ poll, onUpdated }: PollCardProps) {
  const { t } = useTranslation()
  const { polls } = useAppServices()
  const [error, setError] = useState<string | null>(null)
  const voted = poll.myFlatVotedOptionId !== null
  const total = poll.totalVotes || 1

  const vote = async (optionId: string) => {
    setError(null)
    try {
      const next = await polls.vote(poll.id, { optionId })
      onUpdated(next)
    } catch (err: unknown) {
      if (err instanceof ApiError && err.status === 409) {
        setError(t('notices.pollConflict'))
        return
      }
      setError(getApiErrorMessage(err))
    }
  }

  return (
    <article className="flex flex-col gap-3 rounded-2xl bg-[var(--bg-surface)] p-4">
      <h3 className="text-base font-semibold">{poll.question}</h3>
      <p className="text-xs text-[var(--text-muted)]">
        {t('notices.pollCloses', { time: formatCountdown(poll.closesAt) })}
      </p>
      {error ? (
        <InlineAlert message={error} onRetry={() => setError(null)} />
      ) : null}
      <PollOptions
        poll={poll}
        total={total}
        voted={voted || poll.isClosed}
        onVote={(id: string) => void vote(id)}
      />
    </article>
  )
}

function PollOptions({
  poll,
  total,
  voted,
  onVote,
}: {
  poll: Poll
  total: number
  voted: boolean
  onVote: (id: string) => void
}) {
  return (
    <div className="flex flex-col gap-2">
      {poll.options.map((opt) => {
        const pct = Math.round((opt.voteCount / total) * 100)
        return (
          <PollOptionBar
            key={opt.id}
            label={opt.label}
            pct={pct}
            selected={poll.myFlatVotedOptionId === opt.id}
            disabled={voted}
            onVote={() => onVote(opt.id)}
          />
        )
      })}
    </div>
  )
}

function formatCountdown(iso: string): string {
  const ms = new Date(iso).getTime() - Date.now()
  if (ms <= 0) return '0m'
  const hours = Math.floor(ms / 3_600_000)
  const mins = Math.floor((ms % 3_600_000) / 60_000)
  return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`
}
