import { Camera, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import {
  PhotoCompressionError,
  PhotoCompressionService,
} from '@src/core/gate/PhotoCompressionService'

type QuickEntryPhotoCaptureProps = {
  previewUrl: string | null
  onBlob: (blob: Blob | null) => void
  onError: (message: string | null) => void
}

const compressor = new PhotoCompressionService()

export function QuickEntryPhotoCapture({
  previewUrl,
  onBlob,
  onError,
}: QuickEntryPhotoCaptureProps) {
  const { t } = useTranslation()
  const inputRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    return () => {
      if (previewUrl?.startsWith('blob:')) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  const onPick = async (file: File | undefined) => {
    if (!file) return
    setBusy(true)
    onError(null)
    try {
      const jpeg = await compressor.compressToJpeg(file)
      onBlob(jpeg)
    } catch (err: unknown) {
      const key = err instanceof PhotoCompressionError ? err.message : 'UNKNOWN'
      onError(
        t(`gate.photoError.${key}`, {
          defaultValue: t('gate.photoError.UNKNOWN'),
        }),
      )
      onBlob(null)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="sr-only"
        onChange={(e) => void onPick(e.target.files?.[0])}
      />
      {previewUrl ? (
        <PhotoPreview
          url={previewUrl}
          busy={busy}
          onRetake={() => inputRef.current?.click()}
          onRemove={() => onBlob(null)}
        />
      ) : (
        <TactileButton
          variant="ghost"
          loading={busy}
          onClick={() => inputRef.current?.click()}
        >
          <Camera className="size-4" aria-hidden />
          {t('gate.takePhoto')}
        </TactileButton>
      )}
    </div>
  )
}

function PhotoPreview({
  url,
  busy,
  onRetake,
  onRemove,
}: {
  url: string
  busy: boolean
  onRetake: () => void
  onRemove: () => void
}) {
  const { t } = useTranslation()
  return (
    <div className="flex items-center gap-3">
      <img
        src={url}
        alt=""
        className="size-16 rounded-xl object-cover"
        loading="lazy"
      />
      <div className="flex flex-1 flex-wrap gap-2">
        <TactileButton variant="ghost" loading={busy} onClick={onRetake}>
          {t('gate.retakePhoto')}
        </TactileButton>
        <button
          type="button"
          className="inline-flex min-h-[var(--touch-target)] min-w-[var(--touch-target)] items-center justify-center rounded-xl bg-[var(--bg-elevated)]"
          onClick={onRemove}
          aria-label={t('gate.removePhoto')}
        >
          <X className="size-4" aria-hidden />
        </button>
      </div>
    </div>
  )
}
