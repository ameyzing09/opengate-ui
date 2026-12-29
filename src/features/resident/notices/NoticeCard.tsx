import { Megaphone, PartyPopper, Pin, Siren, Wrench } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { Notice } from '@src/core/api/communitySchemas'
import { Badge } from '@src/design-system/primitives/Badge'
import { IconBadge } from '@src/design-system/primitives/IconBadge'

const ANCHOR = {
  GENERAL: { icon: Megaphone, tone: 'sky' },
  MAINTENANCE: { icon: Wrench, tone: 'amber' },
  EMERGENCY: { icon: Siren, tone: 'rose' },
  EVENT: { icon: PartyPopper, tone: 'peach' },
} as const

type NoticeCardProps = {
  notice: Notice
  onOpen: (notice: Notice) => void
}

export function NoticeCard({ notice, onOpen }: NoticeCardProps) {
  const { t } = useTranslation()
  return (
    <button
      type="button"
      className="flex w-full items-start gap-3 rounded-2xl bg-[var(--bg-surface)] p-4 text-left"
      onClick={() => onOpen(notice)}
    >
      <IconBadge {...ANCHOR[notice.category]} />
      <div className="min-w-0 flex-1">
        <NoticeMeta
          category={t(`notices.category.${notice.category}`)}
          danger={notice.category === 'EMERGENCY'}
          pinned={notice.isPinned}
          read={notice.hasRead}
        />
        <h3 className="mt-2 text-base leading-snug font-bold break-words">
          {notice.title}
        </h3>
        <p className="mt-1 line-clamp-2 text-sm text-[var(--text-muted)]">
          {notice.body}
        </p>
      </div>
    </button>
  )
}

function NoticeMeta({
  category,
  danger,
  pinned,
  read,
}: {
  category: string
  danger: boolean
  pinned: boolean
  read: boolean
}) {
  const { t } = useTranslation()
  return (
    <div className="flex flex-wrap items-center gap-2 text-xs">
      <Badge tone={danger ? 'danger' : 'neutral'}>{category}</Badge>
      {pinned ? (
        <Pin className="size-4 text-[var(--accent)]" aria-hidden />
      ) : null}
      {read ? (
        <span className="text-[var(--success)]">{t('notices.readTick')}</span>
      ) : null}
    </div>
  )
}
