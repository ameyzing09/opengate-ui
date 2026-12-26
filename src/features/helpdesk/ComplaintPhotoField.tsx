import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { TactileButton } from '@src/design-system/primitives/TactileButton'

type Props = {
  file: File | null
  onPick: (f: File | null) => void
}

export function ComplaintPhotoField({ file, onPick }: Props) {
  const { t } = useTranslation()
  const [preview, setPreview] = useState<string | null>(null)

  const pick = (next: File | null) => {
    if (preview) URL.revokeObjectURL(preview)
    setPreview(next ? URL.createObjectURL(next) : null)
    onPick(next)
  }

  return (
    <div className="flex flex-col gap-2">
      <label className="min-h-[var(--touch-target)] cursor-pointer rounded-xl border border-dashed border-[var(--border-subtle)] px-3 py-2 text-center text-sm">
        <input
          type="file"
          accept="image/*"
          capture="environment"
          className="sr-only"
          onChange={(e) => pick(e.target.files?.[0] ?? null)}
        />
        {t('helpdesk.attachPhoto')}
      </label>
      {preview && file ? (
        <div className="flex items-center gap-2">
          <img
            src={preview}
            alt=""
            className="size-16 rounded-xl object-cover"
          />
          <TactileButton variant="ghost" onClick={() => pick(null)}>
            {t('gate.removePhoto')}
          </TactileButton>
        </div>
      ) : null}
    </div>
  )
}
