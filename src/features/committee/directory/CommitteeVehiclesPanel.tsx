import { useCallback, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { Vehicle, VehicleType } from '@src/core/api/vehicleSchemas'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useAppServices } from '@src/app/services/useAppServices'
import { FlatPicker } from '@src/features/gate/components/FlatPicker'
import { formatFlatLabel } from '@src/features/shared/formatFlatLabel'
import { InlineAlert } from '@src/features/shared/InlineAlert'
import { LoadingLine } from '@src/features/shared/LoadingLine'
import { TactileButton } from '@src/design-system/primitives/TactileButton'

type CommitteeVehiclesPanelProps = { active: boolean }

export function CommitteeVehiclesPanel({
  active,
}: CommitteeVehiclesPanelProps) {
  const { t } = useTranslation()
  const { vehicles } = useAppServices()
  const [query, setQuery] = useState('')
  const debounceRef = useRef<number | undefined>(undefined)
  const [results, setResults] = useState<Vehicle[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [registerOpen, setRegisterOpen] = useState(false)
  const [plate, setPlate] = useState('')
  const [vehicleType, setVehicleType] = useState<VehicleType>('FOUR_WHEELER')
  const [sticker, setSticker] = useState('')
  const [flatId, setFlatId] = useState<string | undefined>()
  const [busy, setBusy] = useState(false)

  const search = useCallback(
    async (q: string) => {
      if (!active || q.trim().length < 2) {
        setResults([])
        return
      }
      setLoading(true)
      try {
        setResults(await vehicles.search(q))
        setError(null)
      } catch (err: unknown) {
        setError(getApiErrorMessage(err))
      } finally {
        setLoading(false)
      }
    },
    [active, vehicles],
  )

  const onQueryChange = (value: string) => {
    setQuery(value)
    window.clearTimeout(debounceRef.current)
    debounceRef.current = window.setTimeout(() => void search(value), 350)
  }

  const register = async () => {
    if (!flatId || !plate.trim()) return
    setBusy(true)
    try {
      await vehicles.create({
        flatId,
        plateNumber: plate.trim(),
        vehicleType,
        stickerNumber: sticker.trim() || undefined,
      })
      setRegisterOpen(false)
      await search(query || plate)
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const saveSticker = async (id: string, value: string) => {
    setBusy(true)
    try {
      await vehicles.update(id, { stickerNumber: value.trim() || undefined })
      await search(query)
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <input
        className="min-h-[var(--touch-target)] rounded-xl bg-[var(--bg-elevated)] px-3 uppercase"
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
        placeholder={t('vehicles.searchPlaceholder')}
      />
      <TactileButton variant="ghost" onClick={() => setRegisterOpen((v) => !v)}>
        {t('vehicles.registerCommittee')}
      </TactileButton>
      {registerOpen ? (
        <RegisterBlock
          plate={plate}
          vehicleType={vehicleType}
          sticker={sticker}
          busy={busy}
          onPlate={setPlate}
          onType={setVehicleType}
          onSticker={setSticker}
          onFlat={setFlatId}
          onSubmit={() => void register()}
        />
      ) : null}
      {loading ? <LoadingLine /> : null}
      {error ? (
        <InlineAlert message={error} onRetry={() => void search(query)} />
      ) : null}
      <ul className="flex flex-col gap-2">
        {results.map((v) => (
          <CommitteeVehicleRow
            key={v.id}
            vehicle={v}
            busy={busy}
            onSticker={(val) => void saveSticker(v.id, val)}
          />
        ))}
      </ul>
    </div>
  )
}

function RegisterBlock(props: {
  plate: string
  vehicleType: VehicleType
  sticker: string
  busy: boolean
  onPlate: (v: string) => void
  onType: (v: VehicleType) => void
  onSticker: (v: string) => void
  onFlat: (id: string) => void
  onSubmit: () => void
}) {
  const { t } = useTranslation()
  return (
    <div className="flex flex-col gap-2 rounded-xl bg-[var(--bg-surface)] p-3">
      <FlatPicker onPick={(flat) => props.onFlat(flat.flatId)} />
      <input
        className="min-h-[var(--touch-target)] rounded-xl bg-[var(--bg-elevated)] px-3 uppercase"
        value={props.plate}
        onChange={(e) => props.onPlate(e.target.value)}
        placeholder={t('vehicles.plateLabel')}
      />
      <input
        className="min-h-[var(--touch-target)] rounded-xl bg-[var(--bg-elevated)] px-3"
        value={props.sticker}
        onChange={(e) => props.onSticker(e.target.value)}
        placeholder={t('vehicles.stickerLabel')}
      />
      <TactileButton loading={props.busy} onClick={props.onSubmit}>
        {t('vehicles.addAction')}
      </TactileButton>
    </div>
  )
}

function CommitteeVehicleRow({
  vehicle,
  busy,
  onSticker,
}: {
  vehicle: Vehicle
  busy: boolean
  onSticker: (val: string) => void
}) {
  const { t } = useTranslation()
  const [draft, setDraft] = useState(vehicle.stickerNumber ?? '')
  const flat =
    vehicle.wing && vehicle.flatNumber
      ? formatFlatLabel(vehicle.wing, vehicle.flatNumber)
      : '—'
  return (
    <li className="rounded-2xl bg-[var(--bg-surface)] p-4">
      <p className="font-semibold">{vehicle.displayPlate}</p>
      <p className="text-sm text-[var(--text-muted)]">
        {t(`vehicles.type.${vehicle.vehicleType}`)} · {flat}
      </p>
      <div className="mt-2 flex gap-2">
        <input
          className="min-h-[var(--touch-target)] flex-1 rounded-xl bg-[var(--bg-elevated)] px-3"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={t('vehicles.stickerLabel')}
        />
        <TactileButton
          variant="ghost"
          disabled={busy}
          onClick={() => onSticker(draft)}
        >
          {t('vehicles.saveSticker')}
        </TactileButton>
      </div>
    </li>
  )
}
