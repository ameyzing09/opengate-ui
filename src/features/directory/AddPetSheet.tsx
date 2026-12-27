import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { PetSpecies } from '@src/core/api/directorySchemas'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useAppServices } from '@src/app/services/useAppServices'
import { BottomSheet } from '@src/design-system/primitives/BottomSheet'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { HelpdeskFormField } from '@src/features/helpdesk/HelpdeskFormField'
import { InlineAlert } from '@src/features/shared/InlineAlert'

const SPECIES: PetSpecies[] = ['DOG', 'CAT', 'BIRD', 'OTHER']

type Props = {
  open: boolean
  flatId: string
  onClose: () => void
  onSaved: () => void
}

export function AddPetSheet({ open, flatId, onClose, onSaved }: Props) {
  const { t } = useTranslation()
  const { directory } = useAppServices()
  const [name, setName] = useState('')
  const [species, setSpecies] = useState<PetSpecies>('DOG')
  const [breed, setBreed] = useState('')
  const [vaccination, setVaccination] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const submit = async () => {
    setSaving(true)
    setError(null)
    try {
      await directory.addPet(flatId, {
        name: name.trim(),
        species,
        breed: breed.trim() || undefined,
        vaccinationValidUntil: vaccination || undefined,
      })
      onSaved()
      onClose()
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <BottomSheet
      open={open}
      title={t('flatKyc.addPetTitle')}
      onClose={onClose}
      footer={
        <TactileButton
          loading={saving}
          disabled={!name.trim()}
          onClick={() => void submit()}
        >
          {t('flatKyc.save')}
        </TactileButton>
      }
    >
      <div className="flex flex-col gap-3 pb-4">
        {error ? <InlineAlert message={error} /> : null}
        <HelpdeskFormField
          label={t('flatKyc.petName')}
          value={name}
          onChange={setName}
        />
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-[var(--text-muted)]">
            {t('flatKyc.petSpecies')}
          </span>
          <select
            className="min-h-[var(--touch-target)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 text-sm"
            value={species}
            onChange={(e) => setSpecies(e.target.value as PetSpecies)}
          >
            {SPECIES.map((s) => (
              <option key={s} value={s}>
                {t(`flatKyc.species.${s}`)}
              </option>
            ))}
          </select>
        </label>
        <HelpdeskFormField
          label={t('flatKyc.petBreed')}
          value={breed}
          onChange={setBreed}
        />
        <HelpdeskFormField
          label={t('flatKyc.petVaccination')}
          value={vaccination}
          onChange={setVaccination}
        />
      </div>
    </BottomSheet>
  )
}
