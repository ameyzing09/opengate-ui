import { useTranslation } from 'react-i18next'
import { QuickEntryPhotoCapture } from '@src/features/gate/components/QuickEntryPhotoCapture'

export function QuickEntryPhotoBlock({
  photoError,
  photoPreview,
  photoSkippedOffline,
  onBlob,
  onError,
}: {
  photoError: string | null
  photoPreview: string | null
  photoSkippedOffline: boolean
  onBlob: (blob: Blob | null) => void
  onError: (message: string | null) => void
}) {
  const { t } = useTranslation()
  return (
    <>
      {photoError ? (
        <p className="text-sm text-[var(--danger)]" role="alert">
          {photoError}
        </p>
      ) : null}
      <QuickEntryPhotoCapture
        previewUrl={photoPreview}
        onBlob={onBlob}
        onError={onError}
      />
      {photoSkippedOffline ? (
        <p className="text-sm text-[var(--text-muted)]" role="status">
          {t('gate.photoSkippedOffline')}
        </p>
      ) : null}
    </>
  )
}
