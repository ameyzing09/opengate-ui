import { useEffect, useId, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import type { VendorAmcContract } from '@src/core/api/vendorSchemas'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useAppServices } from '@src/app/services/useAppServices'
import { BottomSheet } from '@src/design-system/primitives/BottomSheet'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { VendorSheetField } from '@src/features/vendors/VendorSheetField'
import { InlineAlert } from '@src/features/shared/InlineAlert'

type Props = {
  open: boolean
  vendorId: string | null
  onClose: () => void
  onSaved: () => void
}

export function LogMiniSheet({ open, vendorId, onClose, onSaved }: Props) {
  const { t } = useTranslation()
  const formId = useId()
  const [pending, setPending] = useState(false)

  return (
    <BottomSheet
      open={open}
      title={t('vendors.logService')}
      onClose={onClose}
      footer={
        open && vendorId ? (
          <TactileButton
            variant="primary"
            type="submit"
            form={formId}
            loading={pending}
            disabled={pending}
          >
            {t('vendors.logConfirm')}
          </TactileButton>
        ) : null
      }
    >
      {open && vendorId ? (
        <LogForm
          key={vendorId}
          vendorId={vendorId}
          formId={formId}
          pending={pending}
          setPending={setPending}
          onClose={onClose}
          onSaved={onSaved}
        />
      ) : null}
    </BottomSheet>
  )
}

function LogForm({
  vendorId,
  formId,
  pending,
  setPending,
  onClose,
  onSaved,
}: {
  vendorId: string
  formId: string
  pending: boolean
  setPending: (v: boolean) => void
  onClose: () => void
  onSaved: () => void
}) {
  const { t } = useTranslation()
  const { vendors } = useAppServices()
  const [contracts, setContracts] = useState<VendorAmcContract[]>([])
  const [contractsError, setContractsError] = useState<string | null>(null)
  const [summary, setSummary] = useState('')
  const [servicedAt, setServicedAt] = useState('')
  const [contractId, setContractId] = useState('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    void vendors
      .listContracts(vendorId)
      .then((rows) => {
        if (!cancelled) setContracts(rows)
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setContracts([])
          setContractsError(getApiErrorMessage(err))
        }
      })
    return () => {
      cancelled = true
    }
  }, [vendorId, vendors])

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (pending) return
    if (!summary.trim() || !servicedAt) {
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
    <form
      id={formId}
      className="flex flex-col gap-3 pb-4"
      onSubmit={(e) => void onSubmit(e)}
    >
      {contractsError ? <InlineAlert message={contractsError} /> : null}
      {error ? <InlineAlert message={error} /> : null}
      <VendorSheetField
        label={t('vendors.serviceDate')}
        type="date"
        value={servicedAt}
        disabled={pending}
        onChange={setServicedAt}
      />
      <VendorSheetField
        label={t('vendors.serviceSummary')}
        value={summary}
        disabled={pending}
        onChange={setSummary}
      />
      <label className="flex flex-col gap-2 text-sm">
        <span>{t('vendors.contractOptional')}</span>
        <select
          className="min-h-[var(--touch-target)] rounded-xl border border-[var(--border-subtle)] px-3"
          value={contractId}
          disabled={pending}
          onChange={(e) => setContractId(e.target.value)}
        >
          <option value="">{t('vendors.contractNone')}</option>
          {contracts.map((c) => (
            <option key={c.id} value={c.id}>
              {c.contractTitle}
            </option>
          ))}
        </select>
      </label>
    </form>
  )
}
