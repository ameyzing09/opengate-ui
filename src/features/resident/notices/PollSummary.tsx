import { Vote } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { Poll } from '@src/core/api/communitySchemas'
import { IconBadge } from '@src/design-system/primitives/IconBadge'
import { ProgressRing } from '@src/design-system/primitives/ProgressRing'

export function PollSummary({
  poll,
  countdown,
}: {
  poll: Poll
  countdown: string
}) {
  const { t } = useTranslation()
  const hasVotes = poll.totalVotes > 0
  const lead = hasVotes
    ? Math.round(
        (Math.max(0, ...poll.options.map((o) => o.voteCount)) /
          poll.totalVotes) *
          100,
      )
    : 0

  return (
    <div className="flex items-center gap-3">
      {hasVotes ? null : <IconBadge icon={Vote} tone="teal" />}
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <h3 className="text-base leading-snug font-bold break-words">
          {poll.question}
        </h3>
        <p className="text-xs text-[var(--text-muted)] tabular-nums">
          {t('notices.pollCloses', { time: countdown })}
        </p>
        {hasVotes ? (
          <p className="text-xs font-semibold text-[var(--accent-ink)] tabular-nums">
            {t('notices.pollVotes', { votes: poll.totalVotes })}
          </p>
        ) : null}
      </div>
      {hasVotes ? (
        <div className="flex shrink-0 flex-col items-center gap-1">
          <ProgressRing
            value={lead}
            label={t('notices.pollLeadRing')}
            thickness={11}
            className="size-14"
          >
            <span className="text-xs font-bold">{lead}%</span>
          </ProgressRing>
          <span className="text-xs text-[var(--text-muted)]">
            {t('notices.pollLead')}
          </span>
        </div>
      ) : null}
    </div>
  )
}
