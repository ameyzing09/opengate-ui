import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { BottomSheet } from '@src/design-system/primitives/BottomSheet'
import { useEntryPhotoUrl } from '@src/features/resident/hooks/useEntryPhotoUrl'
import { InlineAlert } from '@src/features/shared/InlineAlert'
import { LoadingLine } from '@src/features/shared/LoadingLine'

type EntryPhotoThumbProps = { entryId: string }

export function EntryPhotoThumb({ entryId }: EntryPhotoThumbProps) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const { url, loading, error } = useEntryPhotoUrl(entryId, true, attempt)
  const retry = () => setAttempt((n) => n + 1)

  if (loading) return <LoadingLine />
  if (error) {
    return <InlineAlert message={error} onRetry={retry} />
  }
  if (!url) return null

  return (
    <>
      <button
        type="button"
        className="min-h-[var(--touch-target)] min-w-[var(--touch-target)] overflow-hidden rounded-xl"
        onClick={() => setOpen(true)}
        aria-label={t('resident.viewPhoto')}
      >
        <img src={url} alt="" className="size-16 object-cover" loading="lazy" />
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
