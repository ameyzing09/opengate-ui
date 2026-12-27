import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type {
  GovernanceDocCategory,
  GovernanceDocVisibility,
} from '@src/core/api/handoverSchemas'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useAppServices } from '@src/app/services/useAppServices'
import { BottomSheet } from '@src/design-system/primitives/BottomSheet'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { InlineAlert } from '@src/features/shared/InlineAlert'

type Props = { open: boolean; onClose: () => void; onSaved: () => void }

export function UploadGovDocSheet({ open, onClose, onSaved }: Props) {
  const { t } = useTranslation()
  const { handover } = useAppServices()
  const fileInput = useRef<HTMLInputElement>(null)
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState<GovernanceDocCategory>('BYLAWS')
  const [visibility, setVisibility] =
    useState<GovernanceDocVisibility>('PUBLIC')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async () => {
    const file = fileInput.current?.files?.[0]
    if (!file || !title.trim()) {
      setError(t('treasurer.formInvalid'))
      return
    }
    setPending(true)
    try {
      await handover.uploadDocument({
        file,
        title: title.trim(),
        category,
        visibility,
      })
      onSaved()
      onClose()
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    } finally {
      setPending(false)
    }
  }

  return (
    <BottomSheet
      open={open}
      title={t('vault.uploadTitle')}
      onClose={onClose}
      footer={
        <TactileButton
          variant="primary"
          disabled={pending}
          onClick={() => void submit()}
        >
          {t('vault.uploadConfirm')}
        </TactileButton>
      }
    >
      <div className="flex flex-col gap-3 pb-4">
        {error ? <InlineAlert message={error} /> : null}
        <label className="flex flex-col gap-2 text-sm">
          <span>{t('vault.docTitle')}</span>
          <input
            className="min-h-[var(--touch-target)] rounded-xl border border-[var(--border-subtle)] px-3"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </label>
        <label className="flex flex-col gap-2 text-sm">
          <span>{t('vault.docCategoryLabel')}</span>
          <select
            className="min-h-[var(--touch-target)] rounded-xl border border-[var(--border-subtle)] px-3"
            value={category}
            onChange={(e) =>
              setCategory(e.target.value as GovernanceDocCategory)
            }
          >
            {(
              ['BYLAWS', 'AGM_MINUTES', 'REGISTRATION_CERT', 'OTHER'] as const
            ).map((c) => (
              <option key={c} value={c}>
                {t(`vault.docCategory.${c}`)}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-2 text-sm">
          <span>{t('vault.visibilityLabel')}</span>
          <select
            className="min-h-[var(--touch-target)] rounded-xl border border-[var(--border-subtle)] px-3"
            value={visibility}
            onChange={(e) =>
              setVisibility(e.target.value as GovernanceDocVisibility)
            }
          >
            <option value="PUBLIC">{t('vault.visibility.PUBLIC')}</option>
            <option value="COMMITTEE_ONLY">
              {t('vault.visibility.COMMITTEE_ONLY')}
            </option>
          </select>
        </label>
        <label className="flex flex-col gap-2 text-sm">
          <span>{t('vault.fileLabel')}</span>
          <input ref={fileInput} type="file" accept="image/*,application/pdf" />
        </label>
      </div>
    </BottomSheet>
  )
}
