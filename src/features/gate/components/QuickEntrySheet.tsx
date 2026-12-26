import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { BottomSheet } from '@src/design-system/primitives/BottomSheet'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import type { GateEntry } from '@src/core/api/gateSchemas'
import type { FlatRow } from '@src/core/gate/FlatsDirectoryDb'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useOnline } from '@src/app/hooks/useOnline'
import { useAppServices } from '@src/app/services/useAppServices'
import { EntryTypeSegment } from '@src/features/gate/components/EntryTypeSegment'
import { FlatPicker } from '@src/features/gate/components/FlatPicker'
import { WingChips } from '@src/features/gate/components/WingChips'
import type { components } from '@src/generated/api-types'
import { InlineAlert } from '@src/features/shared/InlineAlert'
import { QuickFields } from '@src/features/gate/components/QuickEntryFields'
import { QuickEntryPhotoCapture } from '@src/features/gate/components/QuickEntryPhotoCapture'
import { submitQuickEntry } from '@src/features/gate/components/quickEntrySubmit'

type EntryType = components['schemas']['CreateGateEntryDto']['entryType']
type Partner = components['schemas']['CreateGateEntryDto']['deliveryPartner']

type QuickEntrySheetProps = {
  open: boolean
  onClose: () => void
  onLogged: (entry: GateEntry) => void
}

export function QuickEntrySheet({
  open,
  onClose,
  onLogged,
}: QuickEntrySheetProps) {
  const { t } = useTranslation()
  const online = useOnline()
  const { gate, flats } = useAppServices()
  const [entryType, setEntryType] = useState<EntryType>('VISITOR')
  const [wing, setWing] = useState<string | undefined>()
  const [flat, setFlat] = useState<FlatRow | undefined>()
  const [partner, setPartner] = useState<Partner>()
  const [visitorName, setVisitorName] = useState('')
  const [vehicle, setVehicle] = useState('')
  const [wings, setWings] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [syncError, setSyncError] = useState<string | null>(null)
  const [photoBlob, setPhotoBlob] = useState<Blob | null>(null)
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)
  const [photoError, setPhotoError] = useState<string | null>(null)
  const [photoSkippedOffline, setPhotoSkippedOffline] = useState(false)

  useEffect(() => {
    if (!open) return
    void (async () => {
      await flats.syncFromNetwork().catch(() => undefined)
      setWings(await flats.listWings())
    })()
  }, [open, flats])

  const submit = async () => {
    if (!flat) return
    setLoading(true)
    setSyncError(null)
    try {
      const outcome = await submitQuickEntry(gate, {
        flat,
        entryType,
        visitorName,
        partner,
        vehicle,
        photoBlob,
        online,
      })
      setPhotoSkippedOffline(outcome.photoSkippedOffline)
      if (outcome.mode === 'queued' && online) {
        const flushed = await gate.flushOfflineQueue()
        if (!flushed.ok) {
          setSyncError(flushed.message || t('gate.syncFailed'))
          return
        }
      }
      onLogged(outcome.entry)
      onClose()
    } catch (err: unknown) {
      setSyncError(getApiErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <BottomSheet
      open={open}
      title={t('gate.quickEntryTitle')}
      onClose={onClose}
    >
      <div className="flex flex-col gap-4">
        {syncError ? (
          <InlineAlert message={syncError} onRetry={() => void submit()} />
        ) : null}
        <EntryTypeSegment value={entryType} onChange={setEntryType} />
        <WingChips wings={wings} active={wing} onSelect={setWing} />
        <FlatPicker wing={wing} value={flat?.flatId} onPick={setFlat} />
        <QuickFields
          entryType={entryType}
          partner={partner}
          visitorName={visitorName}
          vehicle={vehicle}
          onPartner={setPartner}
          onVisitor={setVisitorName}
          onVehicle={setVehicle}
        />
        {entryType === 'VISITOR' || entryType === 'DELIVERY' ? (
          <>
            {photoError ? (
              <p className="text-sm text-[var(--danger)]" role="alert">
                {photoError}
              </p>
            ) : null}
            <QuickEntryPhotoCapture
              previewUrl={photoPreview}
              onBlob={(blob) => {
                if (photoPreview?.startsWith('blob:')) {
                  URL.revokeObjectURL(photoPreview)
                }
                setPhotoBlob(blob)
                setPhotoPreview(blob ? URL.createObjectURL(blob) : null)
              }}
              onError={setPhotoError}
            />
          </>
        ) : null}
        {photoSkippedOffline ? (
          <p className="text-sm text-[var(--text-muted)]" role="status">
            {t('gate.photoSkippedOffline')}
          </p>
        ) : null}
        <TactileButton
          loading={loading}
          disabled={!flat}
          onClick={() => void submit()}
        >
          {t('gate.submitEntry')}
        </TactileButton>
      </div>
    </BottomSheet>
  )
}
