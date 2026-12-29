import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { BottomSheet } from '@src/design-system/primitives/BottomSheet'
import { useEntryPhotoUrl } from '@src/features/resident/hooks/useEntryPhotoUrl'
import { Skeleton } from '@src/design-system/primitives/Skeleton'
import { PhotoFallback } from '@src/features/shared/PhotoFallback'

type EntryPhotoThumbProps = { entryId: string }

export function EntryPhotoThumb({ entryId }: EntryPhotoThumbProps) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const { url, loading, error } = useEntryPhotoUrl(entryId, true, attempt)
  const retry = () => setAttempt((n) => n + 1)

  if (loading) {
    return (
      <span role="status" className="shrink-0">
        <span className="sr-only">{t('app.loading')}</span>
        <Skeleton className="size-16 rounded-xl" />
      </span>
    )
  }
  if (error) {
    return <PhotoFallback message={error} onRetry={retry} />
  }
  if (!url) return null

  return (
    <>
      <button
        type="button"
        className="aspect-square size-16 shrink-0 overflow-hidden rounded-xl border border-[var(--border-subtle)]"
        onClick={() => setOpen(true)}
        aria-label={t('resident.viewPhoto')}
      >
        <img
          src={url}
          alt=""
          className="size-full object-cover"
          loading="lazy"
        />
      </button>
      <BottomSheet
        open={open}
        title={t('resident.visitorPhoto')}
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
