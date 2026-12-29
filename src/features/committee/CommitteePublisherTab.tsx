import { Plus } from 'lucide-react'
import { useCallback, useState } from 'react'
import { useVisibilityPoll } from '@src/app/hooks/useVisibilityPoll'
import { useTranslation } from 'react-i18next'
import type { Notice, Poll } from '@src/core/api/communitySchemas'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useAppServices } from '@src/app/services/useAppServices'
import { CreateNoticeSheet } from '@src/features/committee/CreateNoticeSheet'
import { CreatePollSheet } from '@src/features/committee/CreatePollSheet'
import { InlineAlert } from '@src/features/shared/InlineAlert'
import { SkeletonList } from '@src/design-system/primitives/Skeleton'
import { TactileButton } from '@src/design-system/primitives/TactileButton'

type CommitteePublisherTabProps = {
  active: boolean
  allowEmergency: boolean
}

export function CommitteePublisherTab({
  active,
  allowEmergency,
}: CommitteePublisherTabProps) {
  const { t } = useTranslation()
  const { notices, polls } = useAppServices()
  const [noticeItems, setNoticeItems] = useState<Notice[]>([])
  const [pollItems, setPollItems] = useState<Poll[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [noticeOpen, setNoticeOpen] = useState(false)
  const [pollOpen, setPollOpen] = useState(false)

  const refresh = useCallback(async () => {
    if (!active) return
    try {
      const [n, p] = await Promise.all([notices.list(), polls.list()])
      setNoticeItems(n.items)
      setPollItems(p.items)
      setError(null)
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [active, notices, polls])

  useVisibilityPoll(active, 5000, refresh)

  if (loading) return <SkeletonList variant="card" />
  if (error)
    return <InlineAlert message={error} onRetry={() => void refresh()} />

  return (
    <div className="flex flex-col gap-4 pb-8">
      <div className="grid grid-cols-2 gap-2">
        <TactileButton onClick={() => setNoticeOpen(true)}>
          <Plus className="size-4" aria-hidden />
          {t('committee.newNotice')}
        </TactileButton>
        <TactileButton variant="ghost" onClick={() => setPollOpen(true)}>
          <Plus className="size-4" aria-hidden />
          {t('committee.newPoll')}
        </TactileButton>
      </div>
      <PublisherNotices items={noticeItems} />
      <PublisherPolls items={pollItems} />
      <CreateNoticeSheet
        open={noticeOpen}
        allowEmergency={allowEmergency}
        onClose={() => setNoticeOpen(false)}
        onCreated={() => void refresh()}
      />
      <CreatePollSheet
        open={pollOpen}
        onClose={() => setPollOpen(false)}
        onCreated={() => void refresh()}
      />
    </div>
  )
}

function PublisherNotices({ items }: { items: Notice[] }) {
  const { t } = useTranslation()
  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-sm font-semibold">{t('notices.circulars')}</h2>
      {items.map((notice) => (
        <article
          key={notice.id}
          className="rounded-xl bg-[var(--bg-surface)] p-3 text-sm"
        >
          <p className="font-semibold">{notice.title}</p>
          {notice.readCount != null && notice.totalFlats != null ? (
            <p className="text-[var(--text-muted)]">
              {t('committee.readProgress', {
                read: notice.readCount,
                total: notice.totalFlats,
              })}
            </p>
          ) : null}
        </article>
      ))}
    </section>
  )
}

function PublisherPolls({ items }: { items: Poll[] }) {
  const { t } = useTranslation()
  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-sm font-semibold">{t('notices.polls')}</h2>
      {items.map((poll) => (
        <article
          key={poll.id}
          className="rounded-xl bg-[var(--bg-surface)] p-3 text-sm"
        >
          <p className="font-semibold">{poll.question}</p>
          <p className="text-[var(--text-muted)]">
            {t('committee.pollVotes', { count: poll.totalVotes })}
          </p>
        </article>
      ))}
    </section>
  )
}
