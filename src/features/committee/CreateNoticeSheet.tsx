import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { BottomSheet } from '@src/design-system/primitives/BottomSheet'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useAppServices } from '@src/app/services/useAppServices'
import type { components } from '@src/generated/api-types'
import { InlineAlert } from '@src/features/shared/InlineAlert'

type Category = components['schemas']['CreateNoticeDto']['category']

type CreateNoticeSheetProps = {
  open: boolean
  allowEmergency: boolean
  onClose: () => void
  onCreated: () => void
}

export function CreateNoticeSheet({
  open,
  allowEmergency,
  onClose,
  onCreated,
}: CreateNoticeSheetProps) {
  const { t } = useTranslation()
  const { notices } = useAppServices()
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [category, setCategory] = useState<Category>('GENERAL')
  const [pinned, setPinned] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async () => {
    if (!title.trim() || !body.trim()) return
    setLoading(true)
    setError(null)
    try {
      await notices.create({
        title: title.trim(),
        body: body.trim(),
        category,
        isPinned: pinned,
      })
      onCreated()
      onClose()
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  const categories: Category[] = allowEmergency
    ? ['GENERAL', 'MAINTENANCE', 'EVENT', 'EMERGENCY']
    : ['GENERAL', 'MAINTENANCE', 'EVENT']

  return (
    <BottomSheet
      open={open}
      title={t('committee.newNotice')}
      onClose={onClose}
      footer={
        <TactileButton
          loading={loading}
          className="w-full"
          onClick={() => void submit()}
        >
          {t('committee.publish')}
        </TactileButton>
      }
    >
      <div className="flex flex-col gap-3 pb-2 text-sm">
        {error ? (
          <InlineAlert message={error} onRetry={() => void submit()} />
        ) : null}
        <input
          className="min-h-[var(--touch-target)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3"
          placeholder={t('committee.noticeTitle')}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <textarea
          className="min-h-28 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2"
          placeholder={t('committee.noticeBody')}
          value={body}
          onChange={(e) => setBody(e.target.value)}
        />
        <label className="flex flex-col gap-1">
          <span>{t('committee.noticeCategory')}</span>
          <select
            className="min-h-[var(--touch-target)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3"
            value={category}
            onChange={(e) => setCategory(e.target.value as Category)}
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {t(`notices.category.${c}`)}
              </option>
            ))}
          </select>
        </label>
        <label className="flex min-h-[var(--touch-target)] items-center gap-2">
          <input
            type="checkbox"
            checked={pinned}
            onChange={(e) => setPinned(e.target.checked)}
          />
          {t('committee.noticePinned')}
        </label>
      </div>
    </BottomSheet>
  )
}
