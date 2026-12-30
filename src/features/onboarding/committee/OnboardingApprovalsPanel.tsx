import { useCallback, useState } from 'react'
import { useVisibilityPoll } from '@src/app/hooks/useVisibilityPoll'
import { useTranslation } from 'react-i18next'
import { useAppServices } from '@src/app/services/useAppServices'
import type { RegistrationRequest } from '@src/core/api/onboardingSchemas'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { Badge } from '@src/design-system/primitives/Badge'
import { SkeletonList } from '@src/design-system/primitives/Skeleton'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { RejectRequestSheet } from '@src/features/onboarding/committee/RejectRequestSheet'
import { InlineAlert } from '@src/features/shared/InlineAlert'

type Props = { active: boolean; onChanged: () => void }

export function OnboardingApprovalsPanel({ active, onChanged }: Props) {
  const { t } = useTranslation()
  const { onboarding } = useAppServices()
  const [rows, setRows] = useState<RegistrationRequest[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [rejectId, setRejectId] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  const load = useCallback(async () => {
    if (!active) return
    setError(null)
    try {
      setRows(await onboarding.listRequests('PENDING'))
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [active, onboarding])

  useVisibilityPoll(active, 15_000, load)

  const toggle = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const approveOne = async (id: string) => {
    setPending(true)
    setError(null)
    try {
      await onboarding.reviewRequest(id, { decision: 'APPROVE' })
      await load()
      onChanged()
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    } finally {
      setPending(false)
    }
  }

  const bulkApprove = async () => {
    if (selected.size === 0) return
    setPending(true)
    setError(null)
    try {
      await onboarding.bulkApproveRequests([...selected])
      setSelected(new Set())
      await load()
      onChanged()
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    } finally {
      setPending(false)
    }
  }

  if (loading && rows.length === 0) {
    return <SkeletonList count={4} />
  }

  return (
    <section className="flex flex-col gap-3">
      {error ? <InlineAlert message={error} /> : null}
      {rows.length === 0 ? (
        <p className="text-sm text-[var(--text-muted)]">
          {t('onboarding.approvals.empty')}
        </p>
      ) : (
        <>
          <div className="flex flex-wrap gap-3">
            <TactileButton
              type="button"
              variant="primary"
              disabled={pending || selected.size === 0}
              onClick={bulkApprove}
            >
              {t('onboarding.approvals.bulkApprove', { count: selected.size })}
            </TactileButton>
          </div>
          <ul className="flex flex-col gap-3">
            {rows.map((row) => (
              <li
                key={row.id}
                className="flex flex-col gap-3 rounded-2xl bg-[var(--bg-surface)] p-3"
              >
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    checked={selected.has(row.id)}
                    onChange={() => toggle(row.id)}
                    aria-label={row.displayName}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold tabular-nums">
                      {row.wing}-{row.flatNumber} · {row.displayName}
                    </p>
                    <Badge tone="neutral">
                      {t(`onboarding.residentType.${row.residentType}`)}
                    </Badge>
                    <p className="mt-1 text-xs text-[var(--text-muted)]">
                      {row.phone ??
                        row.email ??
                        t('onboarding.approvals.noContact')}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-3">
                  <TactileButton
                    type="button"
                    variant="primary"
                    disabled={pending}
                    onClick={() => approveOne(row.id)}
                  >
                    {t('onboarding.approvals.approve')}
                  </TactileButton>
                  <TactileButton
                    type="button"
                    variant="ghost"
                    disabled={pending}
                    onClick={() => setRejectId(row.id)}
                  >
                    {t('onboarding.approvals.reject')}
                  </TactileButton>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
      <RejectRequestSheet
        open={rejectId !== null}
        requestId={rejectId}
        onClose={() => setRejectId(null)}
        onRejected={() => {
          setRejectId(null)
          void load()
          onChanged()
        }}
      />
    </section>
  )
}
