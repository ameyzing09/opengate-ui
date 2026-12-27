import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type {
  VendorAmcContract,
  VendorServiceLog,
} from '@src/core/api/vendorSchemas'
import {
  formatInrFromPaise,
  parseRupeeInputToPaise,
} from '@src/core/ledger/formatInrFromPaise'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useAppServices } from '@src/app/services/useAppServices'
import { BottomSheet } from '@src/design-system/primitives/BottomSheet'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { InlineAlert } from '@src/features/shared/InlineAlert'
import { LoadingLine } from '@src/features/shared/LoadingLine'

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
  }, [vendorId, vendors])

  return (
    <VendorDetailBody
      loading={loading}
      error={error}
      contracts={contracts}
      logs={logs}
      t={t}
      onAddContract={onAddContract}
      onAddLog={onAddLog}
      onRetry={() => {
        setLoading(true)
        setError(null)
        void Promise.all([
          vendors.listContracts(vendorId),
          vendors.listServiceLogs(vendorId),
        ])
          .then(([c, l]) => {
            setContracts(c)
            setLogs(l)
          })
          .catch((err: unknown) => setError(getApiErrorMessage(err)))
          .finally(() => setLoading(false))
      }}
    />
  )
}

function VendorDetailBody(props: {
  loading: boolean
  error: string | null
  contracts: VendorAmcContract[]
  logs: VendorServiceLog[]
  t: (k: string) => string
  onAddContract: () => void
  onAddLog: () => void
  onRetry: () => void
}) {
  if (props.loading) return <LoadingLine />
  if (props.error)
    return <InlineAlert message={props.error} onRetry={props.onRetry} />
  return (
    <Stage
      contracts={props.contracts}
      logs={props.logs}
      t={props.t}
      onAddContract={props.onAddContract}
      onAddLog={props.onAddLog}
    />
  )
}

function Stage({
  contracts,
  logs,
  t,
  onAddContract,
  onAddLog,
}: {
  contracts: VendorAmcContract[]
  logs: VendorServiceLog[]
  t: (k: string) => string
  onAddContract: () => void
  onAddLog: () => void
}) {
  return (
    <div className="flex flex-col gap-4 pb-4">
      <div className="flex flex-col gap-3">
        <h4 className="font-semibold">{t('vendors.contractsTitle')}</h4>
        <TactileButton variant="ghost" onClick={onAddContract}>
          {t('vendors.addContract')}
        </TactileButton>
        {contracts.map((c) => (
          <p key={c.id} className="text-sm">
            {c.contractTitle} · {formatInrFromPaise(c.annualCostPaise)}
          </p>
        ))}
      </div>
      <div className="flex flex-col gap-3">
        <h4 className="font-semibold">{t('vendors.logsTitle')}</h4>
        <TactileButton variant="ghost" onClick={onAddLog}>
          {t('vendors.logService')}
        </TactileButton>
        {logs.map((l) => (
          <p key={l.id} className="text-sm text-[var(--text-muted)]">
            {l.servicedAt}: {l.summary}
          </p>
        ))}
      </div>
    </div>
  )
}

function ContractMiniSheet({
  open,
  vendorId,
  onClose,
  onSaved,
}: {
  open: boolean
  vendorId: string | null
  onClose: () => void
  onSaved: () => void
}) {
  const { t } = useTranslation()
  const { vendors } = useAppServices()
  const [title, setTitle] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [cost, setCost] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async () => {
    if (!vendorId) return
    const annualCostPaise = parseRupeeInputToPaise(cost)
    if (!title.trim() || !startDate || !endDate || annualCostPaise === null) {
      setError(t('treasurer.formInvalid'))
      return
    }
    setPending(true)
    try {
      await vendors.createContract(vendorId, {
        contractTitle: title.trim(),
        startDate,
        endDate,
        annualCostPaise,
        serviceFrequency: 'MONTHLY',
      })
      onSaved()
      onClose()
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    } finally {
      setPending(false)
    }
  }

  return (
    <BottomSheet
      open={open}
      title={t('vendors.addContract')}
      onClose={onClose}
      footer={
        <TactileButton
          variant="primary"
          disabled={pending}
          onClick={() => void submit()}
        >
          {t('vendors.addConfirm')}
        </TactileButton>
      }
    >
      <div className="flex flex-col gap-3 pb-4">
        {error ? <InlineAlert message={error} /> : null}
        <MiniField
          label={t('vendors.contractTitle')}
          value={title}
          onChange={setTitle}
        />
        <MiniField
          label={t('vendors.startDate')}
          value={startDate}
          onChange={setStartDate}
        />
        <MiniField
          label={t('vendors.endDate')}
          value={endDate}
          onChange={setEndDate}
        />
        <MiniField
          label={t('treasurer.billAmount')}
          value={cost}
          onChange={setCost}
        />
      </div>
    </BottomSheet>
  )
}

function LogMiniSheet({
  open,
  vendorId,
  onClose,
  onSaved,
}: {
  open: boolean
  vendorId: string | null
  onClose: () => void
  onSaved: () => void
}) {
  const { t } = useTranslation()
  const { vendors } = useAppServices()
  const [contracts, setContracts] = useState<VendorAmcContract[]>([])
  const [summary, setSummary] = useState('')
  const [servicedAt, setServicedAt] = useState('')
  const [contractId, setContractId] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open || !vendorId) return
    void vendors.listContracts(vendorId).then(setContracts)
  }, [open, vendorId, vendors])

  const submit = async () => {
    if (!vendorId || !summary.trim() || !servicedAt) {
      setError(t('treasurer.formInvalid'))
      return
    }
    setPending(true)
    try {
      await vendors.createServiceLog(vendorId, {
        summary: summary.trim(),
        servicedAt,
        contractId: contractId || undefined,
      })
      onSaved()
      onClose()
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    } finally {
      setPending(false)
    }
  }

  return (
    <BottomSheet
      open={open}
      title={t('vendors.logService')}
      onClose={onClose}
      footer={
        <TactileButton
          variant="primary"
          disabled={pending}
          onClick={() => void submit()}
        >
          {t('vendors.logConfirm')}
        </TactileButton>
      }
    >
      <div className="flex flex-col gap-3 pb-4">
        {error ? <InlineAlert message={error} /> : null}
        <MiniField
          label={t('vendors.serviceDate')}
          value={servicedAt}
          onChange={setServicedAt}
        />
        <MiniField
          label={t('vendors.serviceSummary')}
          value={summary}
          onChange={setSummary}
        />
        <label className="flex flex-col gap-2 text-sm">
          <span>{t('vendors.contractOptional')}</span>
          <select
            className="min-h-[var(--touch-target)] rounded-xl border border-[var(--border-subtle)] px-3"
            value={contractId}
            onChange={(e) => setContractId(e.target.value)}
          >
            <option value="">{t('committee.filterAll')}</option>
            {contracts.map((c) => (
              <option key={c.id} value={c.id}>
                {c.contractTitle}
              </option>
            ))}
          </select>
        </label>
      </div>
    </BottomSheet>
  )
}

function MiniField({
  label,
  value,
  onChange,
}: {
  label: string
  value: string
  onChange: (v: string) => void
}) {
  return (
    <label className="flex flex-col gap-2 text-sm">
      <span>{label}</span>
      <input
        className="min-h-[var(--touch-target)] rounded-xl border border-[var(--border-subtle)] px-3"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  )
}
