import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { FlatDirectoryDetail } from '@src/core/api/directorySchemas'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useVisibilityPoll } from '@src/app/hooks/useVisibilityPoll'
import { useAppServices } from '@src/app/services/useAppServices'
import { AddEmergencyContactSheet } from '@src/features/directory/AddEmergencyContactSheet'
import { AddMemberSheet } from '@src/features/directory/AddMemberSheet'
import { AddPetSheet } from '@src/features/directory/AddPetSheet'
import { DeleteConfirmRow } from '@src/features/directory/DeleteConfirmRow'
import { DirectorySection } from '@src/features/directory/DirectorySection'
import { InlineAlert } from '@src/features/shared/InlineAlert'
import { SkeletonList } from '@src/design-system/primitives/Skeleton'

type Props = { active: boolean }
type SheetKind = 'member' | 'pet' | 'contact' | null

export function FamilyFlatPanel({ active }: Props) {
  const { t } = useTranslation()
  const { directory } = useAppServices()
  const [detail, setDetail] = useState<FlatDirectoryDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [sheet, setSheet] = useState<SheetKind>(null)

  const refresh = useCallback(async () => {
    if (!active) return
    try {
      setDetail(await directory.myFlat())
      setError(null)
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [active, directory])

  useVisibilityPoll(active, 12_000, refresh)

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
  if (!detail) return null

  const flatLabel = `${detail.wing}-${detail.flatNumber}`

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-[var(--text-muted)]">
        {t('flatKyc.flatLabel', { flat: flatLabel })}
      </p>
      <DirectorySection
        title={t('flatKyc.sectionMembers')}
        addLabel={t('flatKyc.addMember')}
        empty={t('flatKyc.emptyMembers')}
        hasItems={detail.members.length > 0}
        onAdd={() => setSheet('member')}
      >
        <ul className="flex flex-col gap-3">
          {detail.members.map((m) => (
            <li key={m.id}>
              <DeleteConfirmRow
                title={m.fullName}
                subtitle={t(`flatKyc.relation.${m.relation}`)}
                onDelete={() =>
                  directory.removeMember(detail.id, m.id).then(refresh)
                }
              />
            </li>
          ))}
        </ul>
      </DirectorySection>
      <DirectorySection
        title={t('flatKyc.sectionPets')}
        addLabel={t('flatKyc.addPet')}
        empty={t('flatKyc.emptyPets')}
        hasItems={detail.pets.length > 0}
        onAdd={() => setSheet('pet')}
      >
        <ul className="flex flex-col gap-3">
          {detail.pets.map((p) => (
            <li key={p.id}>
              <DeleteConfirmRow
                title={p.name}
                subtitle={t(`flatKyc.species.${p.species}`)}
                onDelete={() =>
                  directory.removePet(detail.id, p.id).then(refresh)
                }
              />
            </li>
          ))}
        </ul>
      </DirectorySection>
      <DirectorySection
        title={t('flatKyc.sectionContacts')}
        addLabel={t('flatKyc.addContact')}
        empty={t('flatKyc.emptyContacts')}
        hasItems={detail.emergencyContacts.length > 0}
        onAdd={() => setSheet('contact')}
      >
        <ul className="flex flex-col gap-3">
          {detail.emergencyContacts.map((c) => (
            <li key={c.id}>
              <DeleteConfirmRow
                title={c.contactName}
                subtitle={c.phone}
                onDelete={() =>
                  directory
                    .removeEmergencyContact(detail.id, c.id)
                    .then(refresh)
                }
              />
            </li>
          ))}
        </ul>
      </DirectorySection>
      <AddMemberSheet
        open={sheet === 'member'}
        flatId={detail.id}
        onClose={() => setSheet(null)}
        onSaved={() => void refresh()}
      />
      <AddPetSheet
        open={sheet === 'pet'}
        flatId={detail.id}
        onClose={() => setSheet(null)}
        onSaved={() => void refresh()}
      />
      <AddEmergencyContactSheet
        open={sheet === 'contact'}
        flatId={detail.id}
        onClose={() => setSheet(null)}
        onSaved={() => void refresh()}
      />
    </div>
  )
}
