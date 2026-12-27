import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { VendorServiceCategory } from '@src/core/api/vendorSchemas'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useAppServices } from '@src/app/services/useAppServices'
import { BottomSheet } from '@src/design-system/primitives/BottomSheet'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { InlineAlert } from '@src/features/shared/InlineAlert'

type Props = { open: boolean; onClose: () => void; onSaved: () => void }

export function AddVendorSheet({ open, onClose, onSaved }: Props) {
  const { t } = useTranslation()
  const { vendors } = useAppServices()
  const [name, setName] = useState('')
  const [contactPerson, setContactPerson] = useState('')
  const [phone, setPhone] = useState('')
  const [category, setCategory] = useState<VendorServiceCategory>('LIFT')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async () => {
    if (!name.trim() || !contactPerson.trim() || !phone.trim()) {
      setError(t('treasurer.formInvalid'))
      return
    }
    setPending(true)
    try {
      await vendors.create({
        name: name.trim(),
        contactPerson: contactPerson.trim(),
        phone: phone.trim(),
        serviceCategory: category,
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
      title={t('vendors.addTitle')}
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
      <VendorFormFields
        error={error}
        name={name}
        contactPerson={contactPerson}
        phone={phone}
        category={category}
        setName={setName}
        setContactPerson={setContactPerson}
        setPhone={setPhone}
        setCategory={setCategory}
        t={t}
      />
    </BottomSheet>
  )
}

function VendorFormFields(props: {
  error: string | null
  name: string
  contactPerson: string
  phone: string
  category: VendorServiceCategory
  setName: (v: string) => void
  setContactPerson: (v: string) => void
  setPhone: (v: string) => void
  setCategory: (v: VendorServiceCategory) => void
  t: (k: string) => string
}) {
  const { error, t } = props
  return (
    <div className="flex flex-col gap-3 pb-4">
      {error ? <InlineAlert message={error} /> : null}
      <Input
        label={t('vendors.name')}
        value={props.name}
        onChange={props.setName}
      />
      <Input
        label={t('vendors.contact')}
        value={props.contactPerson}
        onChange={props.setContactPerson}
      />
      <Input
        label={t('vendors.phone')}
        value={props.phone}
        onChange={props.setPhone}
      />
      <label className="flex flex-col gap-2 text-sm">
        <span>{t('vendors.categoryLabel')}</span>
        <select
          className="min-h-[var(--touch-target)] rounded-xl border border-[var(--border-subtle)] px-3"
          value={props.category}
          onChange={(e) =>
            props.setCategory(e.target.value as VendorServiceCategory)
          }
        >
          {(['LIFT', 'SECURITY', 'HOUSEKEEPING', 'OTHER'] as const).map((c) => (
            <option key={c} value={c}>
              {t(`vendors.category.${c}`)}
            </option>
          ))}
        </select>
      </label>
    </div>
  )
}

function Input({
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
