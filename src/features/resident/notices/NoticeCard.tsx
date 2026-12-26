import { Pin } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { Notice } from '@src/core/api/communitySchemas'

type NoticeCardProps = {
  notice: Notice
  onOpen: (notice: Notice) => void
}

export function NoticeCard({ notice, onOpen }: NoticeCardProps) {
  const { t } = useTranslation()
  const danger = notice.category === 'EMERGENCY'
  return (
    <button
      type="button"
      className="w-full rounded-2xl bg-[var(--bg-surface)] p-4 text-left"
      onClick={() => onOpen(notice)}
    >
      <NoticeMeta
        category={t(`notices.category.${notice.category}`)}
        danger={danger}
        pinned={notice.isPinned}
        read={notice.hasRead}
      />
      <h3 className="mt-2 text-base font-semibold">{notice.title}</h3>
      <p className="mt-1 line-clamp-2 text-sm text-[var(--text-muted)]">
        {notice.body}
      </p>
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
      <span
        className={`rounded-lg px-2 py-1 font-semibold ${
          danger
            ? 'bg-[var(--danger)] text-[var(--bg-canvas)]'
            : 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
        }`}
      >
        {category}
      </span>
      {pinned ? (
        <Pin className="size-4 text-[var(--accent)]" aria-hidden />
      ) : null}
      {read ? (
        <span className="text-[var(--success)]">{t('notices.readTick')}</span>
      ) : null}
    </div>
  )
}
