import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { DailyHelpStaff } from '@src/core/api/dailyHelpSchemas'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useAppServices } from '@src/app/services/useAppServices'
import { useVisibilityPoll } from '@src/app/hooks/useVisibilityPoll'
import { CreateDailyHelpSheet } from '@src/features/committee/directory/CreateDailyHelpSheet'
import { FlatPicker } from '@src/features/gate/components/FlatPicker'
import { WingChips } from '@src/features/gate/components/WingChips'
import { formatFlatLabel } from '@src/features/shared/formatFlatLabel'
import { InlineAlert } from '@src/features/shared/InlineAlert'
import { SkeletonList } from '@src/design-system/primitives/Skeleton'
import { TactileButton } from '@src/design-system/primitives/TactileButton'

type DailyHelpDirectoryPanelProps = { active: boolean }

export function DailyHelpDirectoryPanel({
  active,
}: DailyHelpDirectoryPanelProps) {
  const { t } = useTranslation()
  const { dailyHelp, flats } = useAppServices()
  const [staff, setStaff] = useState<DailyHelpStaff[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [wing, setWing] = useState<string | undefined>()
  const [wings, setWings] = useState<string[]>([])
  const [linkTarget, setLinkTarget] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    if (!active) return
    try {
      setStaff(await dailyHelp.list())
      setWings(await flats.listWings())
      setError(null)
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [active, dailyHelp, flats])

  useVisibilityPoll(active, 15_000, refresh)

  const onFlatPicked = async (staffId: string, flatId: string) => {
    const member = staff.find((s) => s.id === staffId)
    const linked = member?.linkedFlats.some((f) => f.flatId === flatId) ?? false
    try {
      if (linked) await dailyHelp.unlinkFlat(staffId, flatId)
      else await dailyHelp.linkFlat(staffId, flatId)
      await refresh()
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    }
  }

  if (loading) return <SkeletonList variant="row" />
  if (error) {
    return (
      <InlineAlert
        message={error}
        onRetry={() => {
          setLoading(true)
          void refresh()
        }}
      />
    )
  }

  return (
    <div className="flex flex-col gap-3">
      <TactileButton variant="ghost" onClick={() => setSheetOpen(true)}>
        {t('directory.addStaff')}
      </TactileButton>
      {staff.length === 0 ? (
        <p className="text-sm text-[var(--text-muted)]">
          {t('directory.staffEmpty')}
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {staff.map((s) => (
            <StaffCard
              key={s.id}
              staff={s}
              linking={linkTarget === s.id}
              onLinkToggle={() =>
                setLinkTarget((id) => (id === s.id ? null : s.id))
              }
            />
          ))}
        </ul>
      )}
      {linkTarget ? (
        <LinkFlatPanel
          wing={wing}
          wings={wings}
          onWing={setWing}
          onPick={(flat) => void onFlatPicked(linkTarget, flat.flatId)}
        />
      ) : null}
      <CreateDailyHelpSheet
        key={sheetOpen ? 'create-open' : 'create-closed'}
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        onCreated={() => void refresh()}
      />
    </div>
  )
}

function StaffCard({
  staff,
  linking,
  onLinkToggle,
}: {
  staff: DailyHelpStaff
  linking: boolean
  onLinkToggle: () => void
}) {
  const { t } = useTranslation()
  return (
    <li className="rounded-2xl bg-[var(--bg-surface)] p-4">
      <p className="font-semibold">{staff.fullName}</p>
      <p className="text-sm text-[var(--text-muted)]">
        {t(`dailyHelp.role.${staff.role}`)}
        {staff.pinCode ? ` · ${staff.pinCode}` : ''}
      </p>
      <p className="mt-1 text-xs text-[var(--text-muted)]">
        {staff.linkedFlats
          .map((f) => formatFlatLabel(f.wing, f.flatNumber))
          .join(', ') || t('directory.noFlats')}
      </p>
      <TactileButton variant="ghost" className="mt-2" onClick={onLinkToggle}>
        {linking ? t('directory.cancelLink') : t('directory.linkFlat')}
      </TactileButton>
    </li>
  )
}

function LinkFlatPanel({
  wing,
  wings,
  onWing,
  onPick,
}: {
  wing?: string
  wings: string[]
  onWing: (w: string | undefined) => void
  onPick: (flat: { flatId: string }) => void
}) {
  return (
    <div className="rounded-xl bg-[var(--bg-elevated)] p-3">
      <WingChips wings={wings} active={wing} onSelect={onWing} />
      <FlatPicker wing={wing} onPick={onPick} />
    </div>
  )
}
