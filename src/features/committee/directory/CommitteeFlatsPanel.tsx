import { Search } from 'lucide-react'
import { PillInput } from '@src/design-system/primitives/PillInput'
import { useCallback, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { FlatDirectoryListItem } from '@src/core/api/directorySchemas'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useVisibilityPoll } from '@src/app/hooks/useVisibilityPoll'
import { useAppServices } from '@src/app/services/useAppServices'
import { FlatDetailSheet } from '@src/features/committee/directory/FlatDetailSheet'
import { OccupancyBadge } from '@src/features/committee/directory/OccupancyBadge'
import { InlineAlert } from '@src/features/shared/InlineAlert'
import { SkeletonList } from '@src/design-system/primitives/Skeleton'

type Props = { active: boolean }

export function CommitteeFlatsPanel({ active }: Props) {
  const { t } = useTranslation()
  const { directory } = useAppServices()
  const [all, setAll] = useState<FlatDirectoryListItem[]>([])
  const [wing, setWing] = useState<string | null>(null)
  const [q, setQ] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selected, setSelected] = useState<FlatDirectoryListItem | null>(null)

  const wings = useMemo(
    () => [...new Set(all.map((r) => r.wing))].sort(),
    [all],
  )

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return all.filter((flat) => {
      if (wing && flat.wing !== wing) return false
      if (!needle) return true
      const label = `${flat.wing}-${flat.flatNumber}`.toLowerCase()
      return label.includes(needle)
    })
  }, [all, wing, q])

  const refresh = useCallback(async () => {
    if (!active) return
    try {
      setAll(await directory.listFlats())
      setError(null)
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [active, directory])

  useVisibilityPoll(active, 15_000, refresh)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        <WingChip
          label={t('committee.flats.allWings')}
          active={!wing}
          onClick={() => setWing(null)}
        />
        {wings.map((w) => (
          <WingChip
            key={w}
            label={w}
            active={wing === w}
            onClick={() => setWing(w)}
          />
        ))}
      </div>
      <PillInput
        icon={Search}
        className="text-sm"
        placeholder={t('committee.flats.search')}
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
      {loading ? <SkeletonList variant="row" /> : null}
      {error ? (
        <InlineAlert
          message={error}
          onRetry={() => {
            setLoading(true)
            void refresh()
          }}
        />
      ) : null}
      {!loading && !error && rows.length === 0 ? (
        <p className="text-sm text-[var(--text-muted)]">
          {t('committee.flats.empty')}
        </p>
      ) : null}
      <ul className="flex flex-col gap-3">
        {rows.map((flat) => (
          <li key={flat.id}>
            <button
              type="button"
              className="flex w-full flex-col gap-2 rounded-2xl bg-[var(--bg-surface)] p-4 text-left"
              onClick={() => setSelected(flat)}
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold">
                  {flat.wing}-{flat.flatNumber}
                </span>
                <OccupancyBadge status={flat.occupancyStatus} />
              </div>
              <p className="text-xs text-[var(--text-muted)]">
                {t('committee.flats.counts', {
                  members: flat.memberCount,
                  pets: flat.petCount,
                  tenants: flat.activeTenantCount,
                })}
              </p>
            </button>
          </li>
        ))}
      </ul>
      <FlatDetailSheet
        open={Boolean(selected)}
        flatId={selected?.id ?? null}
        label={selected ? `${selected.wing}-${selected.flatNumber}` : ''}
        onClose={() => setSelected(null)}
      />
    </div>
  )
}

function WingChip({
  label,
  active,
  onClick,
}: {
  label: string
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      className={`min-h-[var(--touch-target)] min-w-[var(--touch-target)] rounded-full px-3 text-sm font-medium ${
        active
          ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
          : 'bg-[var(--bg-surface)] text-[var(--text-muted)]'
      }`}
      onClick={onClick}
    >
      {label}
    </button>
  )
}
