import { useId, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import {
  vendorServiceCategorySchema,
  type VendorServiceCategory,
} from '@src/core/api/vendorSchemas'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useAppServices } from '@src/app/services/useAppServices'
import { BottomSheet } from '@src/design-system/primitives/BottomSheet'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { VendorSheetField } from '@src/features/vendors/VendorSheetField'
import { InlineAlert } from '@src/features/shared/InlineAlert'

const categories = vendorServiceCategorySchema.options

type Props = { open: boolean; onClose: () => void; onSaved: () => void }

export function AddVendorSheet({ open, onClose, onSaved }: Props) {
  const { t } = useTranslation()
  const formId = useId()
  const [pending, setPending] = useState(false)

  return (
    <BottomSheet
      open={open}
      title={t('vendors.addTitle')}
      onClose={onClose}
      footer={
        open ? (
          <TactileButton
            variant="primary"
            type="submit"
            form={formId}
            loading={pending}
            disabled={pending}
          >
            {t('vendors.addConfirm')}
          </TactileButton>
        ) : null
      }
    >
      {open ? (
        <AddVendorForm
          key="add-vendor"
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

function AddVendorForm({
  formId,
  pending,
  setPending,
  onClose,
  onSaved,
}: {
  formId: string
  pending: boolean
  setPending: (v: boolean) => void
  onClose: () => void
  onSaved: () => void
}) {
  const { t } = useTranslation()
  const { vendors } = useAppServices()
  const [name, setName] = useState('')
  const [contactPerson, setContactPerson] = useState('')
  const [phone, setPhone] = useState('')
  const [category, setCategory] = useState<VendorServiceCategory>('LIFT')
  const [error, setError] = useState<string | null>(null)

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (pending) return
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
    <form
      id={formId}
      className="flex flex-col gap-3 pb-4"
      onSubmit={(e) => void onSubmit(e)}
    >
      {error ? <InlineAlert message={error} /> : null}
      <VendorSheetField
        label={t('vendors.name')}
        value={name}
        disabled={pending}
        onChange={setName}
      />
      <VendorSheetField
        label={t('vendors.contact')}
        value={contactPerson}
        disabled={pending}
        onChange={setContactPerson}
      />
      <VendorSheetField
        label={t('vendors.phone')}
        value={phone}
        disabled={pending}
        onChange={setPhone}
      />
      <label className="flex flex-col gap-2 text-sm">
        <span>{t('vendors.categoryLabel')}</span>
        <select
          className="min-h-[var(--touch-target)] rounded-xl border border-[var(--border-subtle)] px-3"
          value={category}
          disabled={pending}
          onChange={(e) => setCategory(e.target.value as VendorServiceCategory)}
        >
          {categories.map((c) => (
            <option key={c} value={c}>
              {t(`vendors.category.${c}`)}
            </option>
          ))}
        </select>
      </label>
    </form>
  )
}
