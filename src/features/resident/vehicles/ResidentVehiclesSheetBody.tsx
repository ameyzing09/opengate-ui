import { useTranslation } from 'react-i18next'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import type { Vehicle, VehicleType } from '@src/core/api/vehicleSchemas'
import { InlineAlert } from '@src/features/shared/InlineAlert'
import { LoadingLine } from '@src/features/shared/LoadingLine'

type BodyProps = {
  loading: boolean
  error: string | null
  onRetry: () => void
  list: Vehicle[]
  adding: boolean
  plate: string
  vehicleType: VehicleType
  busy: boolean
  onAddToggle: () => void
  onPlate: (v: string) => void
  onType: (v: VehicleType) => void
  onAdd: () => void
  onRemove: (id: string) => void
}

export function ResidentVehiclesSheetBody(props: BodyProps) {
  const { t } = useTranslation()
  if (props.loading) return <LoadingLine />
  if (props.error) {
    return <InlineAlert message={props.error} onRetry={props.onRetry} />
  }
  return (
    <div className="flex flex-col gap-3">
      {props.list.length === 0 ? (
        <p className="text-sm text-[var(--text-muted)]">
          {t('vehicles.myFlatEmpty')}
        </p>
      ) : (
        <VehicleRows
          list={props.list}
          busy={props.busy}
          onRemove={props.onRemove}
        />
      )}
      {props.adding ? (
        <AddForm {...props} />
      ) : (
        <TactileButton variant="ghost" onClick={props.onAddToggle}>
          {t('vehicles.add')}
        </TactileButton>
      )}
    </div>
  )
}

function VehicleRows({
  list,
  busy,
  onRemove,
}: {
  list: Vehicle[]
  busy: boolean
  onRemove: (id: string) => void
}) {
  const { t } = useTranslation()
  return (
    <ul className="flex flex-col gap-2">
      {list.map((v) => (
        <li
          key={v.id}
          className="flex items-center justify-between gap-2 rounded-xl bg-[var(--bg-elevated)] p-3"
        >
          <div>
            <p className="font-semibold">{v.displayPlate}</p>
            <p className="text-xs text-[var(--text-muted)]">
              {t(`vehicles.type.${v.vehicleType}`)}
              {v.stickerNumber
                ? ` · ${t('vehicles.sticker', { number: v.stickerNumber })}`
                : ''}
            </p>
          </div>
          <TactileButton
            variant="ghost"
            disabled={busy}
            onClick={() => onRemove(v.id)}
          >
            {t('vehicles.remove')}
          </TactileButton>
        </li>
      ))}
    </ul>
  )
}

function AddForm(props: BodyProps) {
  const { t } = useTranslation()
  return (
    <div className="flex flex-col gap-2">
      <input
        className="min-h-[var(--tap-min)] rounded-xl bg-[var(--bg-elevated)] px-3 uppercase"
        value={props.plate}
        onChange={(e) => props.onPlate(e.target.value)}
        placeholder={t('vehicles.plateLabel')}
      />
      <select
        className="min-h-[var(--tap-min)] rounded-xl bg-[var(--bg-elevated)] px-3"
        value={props.vehicleType}
        onChange={(e) => props.onType(e.target.value as VehicleType)}
      >
        {(['TWO_WHEELER', 'FOUR_WHEELER', 'EV', 'OTHER'] as const).map(
          (type) => (
            <option key={type} value={type}>
              {t(`vehicles.type.${type}`)}
            </option>
          ),
        )}
      </select>
      <TactileButton loading={props.busy} onClick={props.onAdd}>
        {t('vehicles.addAction')}
      </TactileButton>
    </div>
  )
}
