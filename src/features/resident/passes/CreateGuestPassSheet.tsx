import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { BottomSheet } from '@src/design-system/primitives/BottomSheet'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useAppServices } from '@src/app/services/useAppServices'
import {
  buildPassWindow,
  type ValidityPreset,
} from '@src/features/resident/passes/guestPassValidity'
import { ValidityChips } from '@src/features/resident/passes/ValidityChips'
import { InlineAlert } from '@src/features/shared/InlineAlert'

type CreateGuestPassSheetProps = {
  open: boolean
  onClose: () => void
  onCreated: () => void
}

export function CreateGuestPassSheet({
  open,
  onClose,
  onCreated,
}: CreateGuestPassSheetProps) {
  const { t } = useTranslation()
  const { passes } = useAppServices()
  const [guestName, setGuestName] = useState('')
  const [preset, setPreset] = useState<ValidityPreset>('6h')
  const [customUntil, setCustomUntil] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async () => {
    if (!guestName.trim()) return
    setLoading(true)
    setError(null)
    try {
      const window =
        preset === 'CUSTOM'
          ? {
              validFrom: new Date().toISOString(),
              validUntil: new Date(customUntil).toISOString(),
            }
          : buildPassWindow(preset)
      await passes.create({ guestName: guestName.trim(), ...window })
      onCreated()
      onClose()
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <BottomSheet
      open={open}
      title={t('passes.createTitle')}
      onClose={onClose}
      footer={
        <TactileButton
          loading={loading}
          disabled={!guestName.trim()}
          className="w-full"
          onClick={() => void submit()}
        >
          {t('passes.createAction')}
        </TactileButton>
      }
    >
      <div className="flex flex-col gap-4 pb-2">
        {error ? (
          <InlineAlert message={error} onRetry={() => void submit()} />
        ) : null}
        <input
          className="min-h-[var(--touch-target)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 text-sm"
          placeholder={t('passes.guestName')}
          value={guestName}
          onChange={(e) => setGuestName(e.target.value)}
        />
        <ValidityChips value={preset} onChange={setPreset} />
        {preset === 'CUSTOM' ? (
          <input
            type="datetime-local"
            className="min-h-[var(--touch-target)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 text-sm"
            value={customUntil}
            onChange={(e) => setCustomUntil(e.target.value)}
          />
        ) : null}
      </div>
    </BottomSheet>
  )
}
