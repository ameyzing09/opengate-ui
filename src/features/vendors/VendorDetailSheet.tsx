import { useEffect, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type {
  VendorAmcContract,
  VendorServiceLog,
} from '@src/core/api/vendorSchemas'
import { formatInrFromPaise } from '@src/core/ledger/formatInrFromPaise'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useAppServices } from '@src/app/services/useAppServices'
import { BottomSheet } from '@src/design-system/primitives/BottomSheet'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { ContractMiniSheet } from '@src/features/vendors/ContractMiniSheet'
import { LogMiniSheet } from '@src/features/vendors/LogMiniSheet'
import { InlineAlert } from '@src/features/shared/InlineAlert'
import { SkeletonList } from '@src/design-system/primitives/Skeleton'

type Props = {
  vendorId: string | null
  onClose: () => void
  onChanged: () => void
}

export function VendorDetailSheet({ vendorId, onClose, onChanged }: Props) {
  const { t } = useTranslation()
  const [contractOpen, setContractOpen] = useState(false)
  const [logOpen, setLogOpen] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)

  const bump = () => {
    onChanged()
    setReloadKey((k) => k + 1)
  }

  return (
    <BottomSheet
      open={Boolean(vendorId)}
      title={t('vendors.detailTitle')}
      onClose={onClose}
    >
      {vendorId ? (
        <VendorDetailLoader
          key={`${vendorId}-${reloadKey}`}
          vendorId={vendorId}
          onAddContract={() => setContractOpen(true)}
          onAddLog={() => setLogOpen(true)}
        />
      ) : null}
      <ContractMiniSheet
        open={contractOpen}
        vendorId={vendorId}
        onClose={() => setContractOpen(false)}
        onSaved={() => {
          setContractOpen(false)
          bump()
        }}
      />
      <LogMiniSheet
        open={logOpen}
        vendorId={vendorId}
        onClose={() => setLogOpen(false)}
        onSaved={() => {
          setLogOpen(false)
          bump()
        }}
      />
    </BottomSheet>
  )
}

function VendorDetailLoader({
  vendorId,
  onAddContract,
  onAddLog,
}: {
  vendorId: string
  onAddContract: () => void
  onAddLog: () => void
}) {
  const { t } = useTranslation()
  const { vendors } = useAppServices()
  const [contracts, setContracts] = useState<VendorAmcContract[]>([])
  const [logs, setLogs] = useState<VendorServiceLog[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [retryKey, setRetryKey] = useState(0)

  useEffect(() => {
    let cancelled = false
    void (async () => {
      try {
        const [c, l] = await Promise.all([
          vendors.listContracts(vendorId),
          vendors.listServiceLogs(vendorId),
        ])
        if (!cancelled) {
          setContracts(c)
          setLogs(l)
          setError(null)
        }
      } catch (err: unknown) {
        if (!cancelled) setError(getApiErrorMessage(err))
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [vendorId, vendors, retryKey])

  if (loading) return <SkeletonList variant="card" />
  if (error)
    return (
      <InlineAlert
        message={error}
        onRetry={() => {
          setLoading(true)
          setRetryKey((k) => k + 1)
        }}
      />
    )

  return (
    <div className="flex flex-col gap-4 pb-4">
      <DetailSection
        title={t('vendors.contractsTitle')}
        addLabel={t('vendors.addContract')}
        onAdd={onAddContract}
      >
        {contracts.map((c) => (
          <p key={c.id} className="text-sm">
            {c.contractTitle} · {formatInrFromPaise(c.annualCostPaise)}
          </p>
        ))}
      </DetailSection>
      <DetailSection
        title={t('vendors.logsTitle')}
        addLabel={t('vendors.logService')}
        onAdd={onAddLog}
      >
        {logs.map((l) => (
          <p key={l.id} className="text-sm text-[var(--text-muted)]">
            {l.servicedAt}: {l.summary}
          </p>
        ))}
      </DetailSection>
    </div>
  )
}

function DetailSection({
  title,
  addLabel,
  onAdd,
  children,
}: {
  title: string
  addLabel: string
  onAdd: () => void
  children: ReactNode
}) {
  return (
    <div className="flex flex-col gap-3">
      <h4 className="font-semibold">{title}</h4>
      <TactileButton variant="ghost" onClick={onAdd}>
        {addLabel}
      </TactileButton>
      {children}
    </div>
  )
}
