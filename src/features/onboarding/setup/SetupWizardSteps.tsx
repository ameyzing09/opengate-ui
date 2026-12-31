import { useTranslation } from 'react-i18next'
import { SegmentedControl } from '@src/design-system/primitives/SegmentedControl'
import { PillInput } from '@src/design-system/primitives/PillInput'
import {
  ChipStringList,
  SetupFieldRow,
} from '@src/features/onboarding/setup/ChipStringList'
import type {
  SetupDraft,
  SetupLocale,
} from '@src/features/onboarding/setup/setupWizardModel'
import { SetupOfficerFields } from '@src/features/onboarding/setup/SetupOfficerFields'

type StepProps = {
  draft: SetupDraft
  onPatch: (patch: Partial<SetupDraft>) => void
}

export function SetupIdentityStep({ draft, onPatch }: StepProps) {
  const { t } = useTranslation()
  const locales: SetupLocale[] = ['en', 'mr', 'hi']
  return (
    <SetupFieldRow>
      <label className="flex flex-col gap-2 text-sm">
        <span className="font-semibold">
          {t('onboarding.setup.societyName')}
        </span>
        <PillInput
          value={draft.societyName}
          onChange={(e) => onPatch({ societyName: e.target.value })}
          required
        />
      </label>
      <label className="flex flex-col gap-2 text-sm">
        <span className="font-semibold">
          {t('onboarding.setup.societyCode')}
        </span>
        <PillInput
          value={draft.societyCode}
          onChange={(e) =>
            onPatch({ societyCode: e.target.value.toUpperCase() })
          }
          autoCapitalize="characters"
          required
        />
      </label>
      <label className="flex flex-col gap-2 text-sm">
        <span className="font-semibold">
          {t('onboarding.setup.publicBaseUrl')}
        </span>
        <PillInput
          value={draft.publicBaseUrl}
          onChange={(e) => onPatch({ publicBaseUrl: e.target.value })}
          required
        />
      </label>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-semibold">
          {t('onboarding.setup.defaultLocale')}
        </span>
        <SegmentedControl
          value={draft.defaultLocale}
          options={locales.map((id) => ({
            id,
            label: t(
              `account.language${id === 'en' ? 'En' : id === 'mr' ? 'Mr' : 'Hi'}`,
            ),
          }))}
          onChange={(next) => onPatch({ defaultLocale: next })}
          aria-label={t('onboarding.setup.defaultLocale')}
        />
      </div>
      <label className="flex flex-col gap-2 text-sm">
        <span>{t('onboarding.setup.registrationNumber')}</span>
        <PillInput
          value={draft.registrationNumber}
          onChange={(e) => onPatch({ registrationNumber: e.target.value })}
        />
      </label>
      <label className="flex flex-col gap-2 text-sm">
        <span>{t('onboarding.setup.address')}</span>
        <PillInput
          value={draft.address}
          onChange={(e) => onPatch({ address: e.target.value })}
        />
      </label>
    </SetupFieldRow>
  )
}

export function SetupCommitteeStep({ draft, onPatch }: StepProps) {
  const { t } = useTranslation()
  return (
    <SetupFieldRow>
      <p className="text-sm text-[var(--text-muted)]">
        {t('onboarding.setup.chairmanHint')}
      </p>
      <SetupOfficerFields
        prefix="chairman"
        name={draft.chairmanName}
        phone={draft.chairmanPhone}
        email={draft.chairmanEmail}
        password={draft.chairmanPassword}
        phoneRequired
        onPatch={onPatch}
      />
      <p className="text-sm font-semibold">
        {t('onboarding.setup.secretaryOptional')}
      </p>
      <SetupOfficerFields
        prefix="secretary"
        name={draft.secretaryName}
        phone={draft.secretaryPhone}
        email={draft.secretaryEmail}
        password={draft.secretaryPassword}
        onPatch={onPatch}
      />
      <p className="text-sm font-semibold">
        {t('onboarding.setup.treasurerOptional')}
      </p>
      <SetupOfficerFields
        prefix="treasurer"
        name={draft.treasurerName}
        phone={draft.treasurerPhone}
        email={draft.treasurerEmail}
        password={draft.treasurerPassword}
        onPatch={onPatch}
      />
    </SetupFieldRow>
  )
}

export function SetupGatesStep({ draft, onPatch }: StepProps) {
  const { t } = useTranslation()
  return (
    <SetupFieldRow>
      <ChipStringList
        label={t('onboarding.setup.gateNames')}
        items={draft.gateNames}
        placeholder={t('onboarding.setup.gatePlaceholder')}
        addLabel={t('onboarding.setup.addChip')}
        onChange={(gateNames) => onPatch({ gateNames })}
      />
      <ChipStringList
        label={t('onboarding.setup.amenitiesOptional')}
        items={draft.amenityNames}
        placeholder={t('onboarding.setup.amenityPlaceholder')}
        addLabel={t('onboarding.setup.addChip')}
        onChange={(amenityNames) => onPatch({ amenityNames })}
      />
    </SetupFieldRow>
  )
}
