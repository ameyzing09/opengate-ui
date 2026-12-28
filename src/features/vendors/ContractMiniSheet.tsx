import { useId, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import {
  vendorServiceFrequencySchema,
  type VendorServiceFrequency,
} from '@src/core/api/vendorSchemas'
import { parseRupeeInputToPaise } from '@src/core/ledger/formatInrFromPaise'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useAppServices } from '@src/app/services/useAppServices'
import { BottomSheet } from '@src/design-system/primitives/BottomSheet'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { VendorSheetField } from '@src/features/vendors/VendorSheetField'
import { InlineAlert } from '@src/features/shared/InlineAlert'

const frequencies = vendorServiceFrequencySchema.options

type Props = {
  open: boolean
  vendorId: string | null
  onClose: () => void
  onSaved: () => void
}

export function ContractMiniSheet({ open, vendorId, onClose, onSaved }: Props) {
  const { t } = useTranslation()
  const formId = useId()
  const [pending, setPending] = useState(false)

  return (
    <BottomSheet
      open={open}
      title={t('vendors.addContract')}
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
            {t('vendors.contractConfirm')}
          </TactileButton>
        ) : null
      }
    >
      {open && vendorId ? (
        <ContractForm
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

function ContractForm({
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
  const [title, setTitle] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [cost, setCost] = useState('')
  const [serviceFrequency, setServiceFrequency] =
    useState<VendorServiceFrequency>('MONTHLY')
  const [error, setError] = useState<string | null>(null)

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (pending) return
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
        serviceFrequency,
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
      {error ? <InlineAlert message={error} /> : null}
      <VendorSheetField
        label={t('vendors.contractTitle')}
        value={title}
        disabled={pending}
        onChange={setTitle}
      />
      <VendorSheetField
        label={t('vendors.startDate')}
        type="date"
        value={startDate}
        disabled={pending}
        onChange={setStartDate}
      />
      <VendorSheetField
        label={t('vendors.endDate')}
        type="date"
        value={endDate}
        disabled={pending}
        onChange={setEndDate}
      />
      <VendorSheetField
        label={t('treasurer.billAmount')}
        value={cost}
        disabled={pending}
        onChange={setCost}
      />
      <label className="flex flex-col gap-2 text-sm">
        <span>{t('vendors.serviceFrequencyLabel')}</span>
        <select
          className="min-h-[var(--touch-target)] rounded-xl border border-[var(--border-subtle)] px-3"
          value={serviceFrequency}
          disabled={pending}
          onChange={(e) =>
            setServiceFrequency(e.target.value as VendorServiceFrequency)
          }
        >
          {frequencies.map((f) => (
            <option key={f} value={f}>
              {t(`vendors.serviceFrequency.${f}`)}
            </option>
          ))}
        </select>
      </label>
    </form>
  )
}
