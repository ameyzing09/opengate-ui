import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { Notice } from '@src/core/api/communitySchemas'
import { BottomSheet } from '@src/design-system/primitives/BottomSheet'
import { useAppServices } from '@src/app/services/useAppServices'

type NoticeReaderSheetProps = {
  notice: Notice | null
  onClose: () => void
  onRead: (id: string) => void
}

export function NoticeReaderSheet({
  notice,
  onClose,
  onRead,
}: NoticeReaderSheetProps) {
  const { t } = useTranslation()
  const { notices } = useAppServices()
  const [read, setRead] = useState(false)

  useEffect(() => {
    if (!notice || notice.hasRead) return
    let live = true
    void notices.markRead(notice.id).then(() => {
      if (live) {
        setRead(true)
        onRead(notice.id)
      }
    })
    return () => {
      live = false
    }
  }, [notice, notices, onRead])

  if (!notice) return null
  return (
    <BottomSheet open={Boolean(notice)} title={notice.title} onClose={onClose}>
      <article className="flex flex-col gap-3 text-sm">
        {read || notice.hasRead ? (
          <p className="text-[var(--success)]">{t('notices.readTick')}</p>
        ) : null}
        <p className="whitespace-pre-wrap">{notice.body}</p>
      </article>
    </BottomSheet>
  )
}
