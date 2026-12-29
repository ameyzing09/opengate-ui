import { Search } from 'lucide-react'
import { PillInput } from '@src/design-system/primitives/PillInput'
import { useCallback, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { Vehicle } from '@src/core/api/vehicleSchemas'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useAppServices } from '@src/app/services/useAppServices'
import { formatFlatLabel } from '@src/features/shared/formatFlatLabel'
import { InlineAlert } from '@src/features/shared/InlineAlert'
import { SkeletonList } from '@src/design-system/primitives/Skeleton'

type VehicleLookupPanelProps = { active: boolean }

export function VehicleLookupPanel({ active }: VehicleLookupPanelProps) {
  const { t } = useTranslation()
  const { vehicles } = useAppServices()
  const [query, setQuery] = useState('')
  const debounceRef = useRef<number | undefined>(undefined)
  const [results, setResults] = useState<Vehicle[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const search = useCallback(
    async (q: string) => {
      if (!active || q.trim().length < 2) {
        setResults([])
        setError(null)
        return
      }
      setLoading(true)
      try {
        setResults(await vehicles.search(q))
        setError(null)
      } catch (err: unknown) {
        setError(getApiErrorMessage(err))
        setResults([])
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

  return (
    <div className="flex flex-col gap-3">
      <label className="flex flex-col gap-1 text-sm">
        <span className="text-[var(--text-muted)]">
          {t('vehicles.searchLabel')}
        </span>
        <PillInput
          icon={Search}
          className="og-input uppercase"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder={t('vehicles.searchPlaceholder')}
        />
      </label>
      {loading ? <SkeletonList count={1} variant="row" /> : null}
      {error ? (
        <InlineAlert message={error} onRetry={() => void search(query)} />
      ) : null}
      {!loading &&
      !error &&
      query.trim().length >= 2 &&
      results.length === 0 ? (
        <p className="text-sm text-[var(--text-muted)]">
          {t('vehicles.searchEmpty')}
        </p>
      ) : null}
      <ul className="flex flex-col gap-2">
        {results.map((v) => (
          <VehicleCard key={v.id} vehicle={v} />
        ))}
      </ul>
    </div>
  )
}

function VehicleCard({ vehicle }: { vehicle: Vehicle }) {
  const { t } = useTranslation()
  const flat =
    vehicle.wing && vehicle.flatNumber
      ? formatFlatLabel(vehicle.wing, vehicle.flatNumber)
      : '—'
  return (
    <li className="rounded-2xl bg-[var(--bg-surface)] p-4">
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-base font-semibold tracking-wide">
          {vehicle.displayPlate}
        </p>
        {vehicle.stickerNumber ? (
          <span className="rounded-full bg-[var(--accent)]/20 px-2 py-0.5 text-xs font-semibold">
            {t('vehicles.sticker', { number: vehicle.stickerNumber })}
          </span>
        ) : null}
      </div>
      <p className="text-sm text-[var(--text-muted)]">
        {t(`vehicles.type.${vehicle.vehicleType}`)} · {flat}
      </p>
    </li>
  )
}
