import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { GateEntry } from '@src/core/api/gateSchemas'
import type { FlatRow } from '@src/core/gate/FlatsDirectoryDb'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useOnline } from '@src/app/hooks/useOnline'
import { useAppServices } from '@src/app/services/useAppServices'
import type { components } from '@src/generated/api-types'
import { submitQuickEntry } from '@src/features/gate/components/quickEntrySubmit'

type EntryType = components['schemas']['CreateGateEntryDto']['entryType']
type Partner = components['schemas']['CreateGateEntryDto']['deliveryPartner']

export function useQuickEntrySheet(
  open: boolean,
  onClose: () => void,
  onLogged: (entry: GateEntry) => void,
) {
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

  const setPhoto = (blob: Blob | null) => {
    if (photoPreview?.startsWith('blob:')) URL.revokeObjectURL(photoPreview)
    setPhotoBlob(blob)
    setPhotoPreview(blob ? URL.createObjectURL(blob) : null)
  }

  return {
    entryType,
    setEntryType,
    wing,
    setWing,
    flat,
    setFlat,
    partner,
    setPartner,
    visitorName,
    setVisitorName,
    vehicle,
    setVehicle,
    wings,
    loading,
    syncError,
    photoPreview,
    photoError,
    photoSkippedOffline,
    setPhotoError,
    setPhoto,
    submit,
  }
}
