import { useId, useMemo, useRef, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import {
  governanceDocCategorySchema,
  type GovernanceDocCategory,
  type GovernanceDocVisibility,
} from '@src/core/api/handoverSchemas'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useAppServices } from '@src/app/services/useAppServices'
import { BottomSheet } from '@src/design-system/primitives/BottomSheet'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { InlineAlert } from '@src/features/shared/InlineAlert'

const allCategories = governanceDocCategorySchema.options

type Props = {
  open: boolean
  onClose: () => void
  onSaved: () => void
  allowedCategories?: GovernanceDocCategory[]
}

export function UploadGovDocSheet({
  open,
  onClose,
  onSaved,
  allowedCategories,
}: Props) {
  const { t } = useTranslation()
  const formId = useId()
  const [pending, setPending] = useState(false)
  const categories = useMemo(
    () => allowedCategories ?? allCategories,
    [allowedCategories],
  )

  return (
    <BottomSheet
      open={open}
      title={t('vault.uploadTitle')}
      onClose={onClose}
      footer={
        open ? (
          <TactileButton
            variant="primary"
            type="submit"
            form={formId}
            loading={pending}
            disabled={pending}
          >
            {t('vault.uploadConfirm')}
          </TactileButton>
        ) : null
      }
    >
      {open ? (
        <UploadGovDocForm
          formId={formId}
          categories={categories}
          pending={pending}
          setPending={setPending}
          onClose={onClose}
          onSaved={onSaved}
        />
      ) : null}
    </BottomSheet>
  )
}

function UploadGovDocForm({
  formId,
  categories,
  pending,
  setPending,
  onClose,
  onSaved,
}: {
  formId: string
  categories: GovernanceDocCategory[]
  pending: boolean
  setPending: (v: boolean) => void
  onClose: () => void
  onSaved: () => void
}) {
  const { t } = useTranslation()
  const { handover } = useAppServices()
  const fileInput = useRef<HTMLInputElement>(null)
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState<GovernanceDocCategory>(
    () => categories[0] ?? 'OTHER',
  )
  const [visibility, setVisibility] =
    useState<GovernanceDocVisibility>('PUBLIC')
  const [error, setError] = useState<string | null>(null)

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (pending) return
    const file = fileInput.current?.files?.[0]
    const safeCategory = categories.includes(category)
      ? category
      : (categories[0] ?? 'OTHER')
    if (!file || !title.trim()) {
      setError(t('treasurer.formInvalid'))
      return
    }
    setPending(true)
    try {
      await handover.uploadDocument({
        file,
        title: title.trim(),
        category: safeCategory,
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
    <form
      id={formId}
      className="flex flex-col gap-3 pb-4"
      onSubmit={(e) => void onSubmit(e)}
    >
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
          value={categories.includes(category) ? category : categories[0]}
          onChange={(e) => setCategory(e.target.value as GovernanceDocCategory)}
        >
          {categories.map((c) => (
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
    </form>
  )
}
