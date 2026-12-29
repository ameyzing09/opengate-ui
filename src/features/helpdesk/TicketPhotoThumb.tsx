import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { HelpdeskPhotoKind } from '@src/core/api/helpdeskSchemas'
import { BottomSheet } from '@src/design-system/primitives/BottomSheet'
import { useTicketPhotoUrl } from '@src/features/helpdesk/hooks/useTicketPhotoUrl'
import { PhotoFallback } from '@src/features/shared/PhotoFallback'
import { LoadingLine } from '@src/features/shared/LoadingLine'

type Props = {
  ticketId: string
  kind: HelpdeskPhotoKind
  caption?: string
}

export function TicketPhotoThumb({ ticketId, kind, caption }: Props) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const { url, loading, error } = useTicketPhotoUrl(
    ticketId,
    kind,
    true,
    attempt,
  )
  if (loading) return <LoadingLine />
  if (error) {
    return (
      <PhotoFallback
        message={error}
        caption={caption}
        onRetry={() => setAttempt((n) => n + 1)}
      />
    )
  }
  if (!url) return null
  return (
    <>
      <figure className="flex flex-col gap-1">
        <button
          type="button"
          className="aspect-square w-20 overflow-hidden rounded-xl border border-[var(--border-subtle)]"
          onClick={() => setOpen(true)}
          aria-label={t('helpdesk.viewPhoto')}
        >
          <img
            src={url}
            alt=""
            className="size-full object-cover"
            loading="lazy"
          />
        </button>
        {caption ? (
          <figcaption className="text-center text-[10px] text-[var(--text-muted)]">
            {caption}
          </figcaption>
        ) : null}
      </figure>
      <BottomSheet
        open={open}
        title={t('helpdesk.viewPhoto')}
        onClose={() => setOpen(false)}
      >
        <img
          src={url}
          alt=""
          className="max-h-[var(--sheet-max-h)] w-full rounded-xl object-contain"
        />
      </BottomSheet>
    </>
  )
}
