import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  vendorServiceCategorySchema,
  type Vendor,
  type VendorServiceCategory,
} from '@src/core/api/vendorSchemas'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useVisibilityPoll } from '@src/app/hooks/useVisibilityPoll'
import { useAppServices } from '@src/app/services/useAppServices'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { AmcAlertsCard } from '@src/features/vendors/AmcAlertsCard'
import { AddVendorSheet } from '@src/features/vendors/AddVendorSheet'
import { VendorDetailSheet } from '@src/features/vendors/VendorDetailSheet'
import { InlineAlert } from '@src/features/shared/InlineAlert'
import { SkeletonList } from '@src/design-system/primitives/Skeleton'

const categories: (VendorServiceCategory | 'ALL')[] = [
  'ALL',
  ...vendorServiceCategorySchema.options,
]

export function CommitteeVendorsSection({ active }: { active: boolean }) {
  const { t } = useTranslation()
  const { vendors } = useAppServices()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filter, setFilter] = useState<(typeof categories)[number]>('ALL')
  const [rows, setRows] = useState<Vendor[]>([])
  const [alerts, setAlerts] = useState<
    Awaited<ReturnType<typeof vendors.listExpiringAmc>>
  >([])
  const [addOpen, setAddOpen] = useState(false)
  const [detailId, setDetailId] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    if (!active) return
    try {
      const query = filter === 'ALL' ? undefined : { serviceCategory: filter }
      const [list, amc] = await Promise.all([
        vendors.list(query),
        vendors.listExpiringAmc(45),
      ])
      setRows(list)
      setAlerts(amc)
      setError(null)
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [active, filter, vendors])

  useVisibilityPoll(active, 15_000, refresh)

  return (
    <section className="flex flex-col gap-4">
      <AmcAlertsCard alerts={alerts} />
      <TactileButton variant="primary" onClick={() => setAddOpen(true)}>
        {t('vendors.addVendor')}
      </TactileButton>
      <VendorCategoryChips filter={filter} onPick={setFilter} t={t} />
      {loading ? <SkeletonList variant="card" /> : null}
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
        <p className="text-sm text-[var(--text-muted)]">{t('vendors.empty')}</p>
      ) : null}
      {rows.map((vendor) => (
        <button
          key={vendor.id}
          type="button"
          className="rounded-2xl bg-[var(--bg-surface)] p-4 text-left"
          onClick={() => setDetailId(vendor.id)}
        >
          <p className="font-medium">{vendor.name}</p>
          <p className="text-sm text-[var(--text-muted)]">
            {t(`vendors.category.${vendor.serviceCategory}`)}
          </p>
        </button>
      ))}
      <AddVendorSheet
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onSaved={() => void refresh()}
      />
      <VendorDetailSheet
        vendorId={detailId}
        onClose={() => setDetailId(null)}
        onChanged={() => void refresh()}
      />
    </section>
  )
}

function VendorCategoryChips({
  filter,
  onPick,
  t,
}: {
  filter: (typeof categories)[number]
  onPick: (c: (typeof categories)[number]) => void
  t: (k: string) => string
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {categories.map((c) => (
        <TactileButton
          key={c}
          variant="ghost"
          className={
            filter === c
              ? 'border border-[var(--border-subtle)] bg-[var(--bg-elevated)]'
              : ''
          }
          onClick={() => onPick(c)}
        >
          {c === 'ALL' ? t('committee.filterAll') : t(`vendors.category.${c}`)}
        </TactileButton>
      ))}
    </div>
  )
}
