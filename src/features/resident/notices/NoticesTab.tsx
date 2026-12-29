import { useCallback, useState } from 'react'
import { useVisibilityPoll } from '@src/app/hooks/useVisibilityPoll'
import { useTranslation } from 'react-i18next'
import type { Notice, Poll } from '@src/core/api/communitySchemas'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useAppServices } from '@src/app/services/useAppServices'
import {
  NoticePollSegment,
  type NoticeSection,
} from '@src/features/resident/notices/NoticePollSegment'
import { NoticeCard } from '@src/features/resident/notices/NoticeCard'
import { NoticeReaderSheet } from '@src/features/resident/notices/NoticeReaderSheet'
import { PollCard } from '@src/features/resident/notices/PollCard'
import { InlineAlert } from '@src/features/shared/InlineAlert'
import { SkeletonList } from '@src/design-system/primitives/Skeleton'

export function NoticesTab({ active }: { active: boolean }) {
  const { t } = useTranslation()
  const { notices, polls } = useAppServices()
  const [section, setSection] = useState<NoticeSection>('circulars')
  const [noticeItems, setNoticeItems] = useState<Notice[]>([])
  const [pollItems, setPollItems] = useState<Poll[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reader, setReader] = useState<Notice | null>(null)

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

  return (
    <div className="flex flex-col gap-4">
      <NoticePollSegment value={section} onChange={setSection} />
      {loading ? <SkeletonList variant="card" /> : null}
      {error ? (
        <InlineAlert message={error} onRetry={() => void refresh()} />
      ) : null}
      {!loading && !error && section === 'circulars' ? (
        <NoticesList
          items={noticeItems}
          empty={t('notices.empty')}
          onOpen={setReader}
        />
      ) : null}
      {!loading && !error && section === 'polls' ? (
        <PollsList
          items={pollItems}
          empty={t('notices.pollsEmpty')}
          onUpdated={(poll) =>
            setPollItems((prev) =>
              prev.map((p) => (p.id === poll.id ? poll : p)),
            )
          }
        />
      ) : null}
      <NoticeReaderSheet
        notice={reader}
        onClose={() => setReader(null)}
        onRead={(id) =>
          setNoticeItems((prev) =>
            prev.map((n) => (n.id === id ? { ...n, hasRead: true } : n)),
          )
        }
      />
    </div>
  )
}

function NoticesList({
  items,
  empty,
  onOpen,
}: {
  items: Notice[]
  empty: string
  onOpen: (n: Notice) => void
}) {
  if (items.length === 0) {
    return <p className="text-sm text-[var(--text-muted)]">{empty}</p>
  }
  return (
    <ul className="flex flex-col gap-3">
      {items.map((notice) => (
        <li key={notice.id}>
          <NoticeCard notice={notice} onOpen={onOpen} />
        </li>
      ))}
    </ul>
  )
}

function PollsList({
  items,
  empty,
  onUpdated,
}: {
  items: Poll[]
  empty: string
  onUpdated: (poll: Poll) => void
}) {
  if (items.length === 0) {
    return <p className="text-sm text-[var(--text-muted)]">{empty}</p>
  }
  return (
    <ul className="flex flex-col gap-4">
      {items.map((poll) => (
        <li key={poll.id}>
          <PollCard poll={poll} onUpdated={onUpdated} />
        </li>
      ))}
    </ul>
  )
}
