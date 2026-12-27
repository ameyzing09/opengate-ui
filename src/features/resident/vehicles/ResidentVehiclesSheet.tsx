import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { BottomSheet } from '@src/design-system/primitives/BottomSheet'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import type { Vehicle, VehicleType } from '@src/core/api/vehicleSchemas'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useAppServices } from '@src/app/services/useAppServices'
import { useVisibilityPoll } from '@src/app/hooks/useVisibilityPoll'
import { ResidentVehiclesSheetBody } from '@src/features/resident/vehicles/ResidentVehiclesSheetBody'

type ResidentVehiclesSheetProps = {
  open: boolean
  onClose: () => void
}

export function ResidentVehiclesSheet({
  open,
  onClose,
}: ResidentVehiclesSheetProps) {
  const { t } = useTranslation()
  const { vehicles } = useAppServices()
  const [list, setList] = useState<Vehicle[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [adding, setAdding] = useState(false)
  const [plate, setPlate] = useState('')
  const [vehicleType, setVehicleType] = useState<VehicleType>('FOUR_WHEELER')
  const [busy, setBusy] = useState(false)

  const refresh = useCallback(async () => {
    try {
      setList(await vehicles.listMyFlat())
      setError(null)
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [vehicles])

  useVisibilityPoll(open, 60_000, () => {
    if (open) void refresh()
  })

  const add = async () => {
    if (!plate.trim()) return
    setBusy(true)
    try {
      await vehicles.create({ plateNumber: plate.trim(), vehicleType })
      setPlate('')
      setAdding(false)
      await refresh()
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const remove = async (id: string) => {
    setBusy(true)
    try {
      await vehicles.remove(id)
      await refresh()
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <BottomSheet
      open={open}
      title={t('vehicles.myFlatTitle')}
      onClose={onClose}
      footer={
        adding ? (
          <TactileButton
            loading={busy}
            disabled={!plate.trim()}
            className="w-full"
            onClick={() => void add()}
          >
            {t('vehicles.addAction')}
          </TactileButton>
        ) : undefined
      }
    >
      <ResidentVehiclesSheetBody
        loading={loading}
        error={error}
        onRetry={() => {
          setLoading(true)
          void refresh()
        }}
        list={list}
        adding={adding}
        plate={plate}
        vehicleType={vehicleType}
        busy={busy}
        onAddToggle={() => setAdding((v) => !v)}
        onPlate={setPlate}
        onType={setVehicleType}
        onAdd={() => void add()}
        onRemove={(id) => void remove(id)}
      />
    </BottomSheet>
  )
}
