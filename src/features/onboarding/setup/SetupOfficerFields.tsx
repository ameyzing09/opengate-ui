import { useTranslation } from 'react-i18next'
import { PillInput } from '@src/design-system/primitives/PillInput'
import type { SetupDraft } from '@src/features/onboarding/setup/setupWizardModel'

type Props = {
  prefix: 'chairman' | 'secretary' | 'treasurer'
  name: string
  phone: string
  email: string
  password: string
  phoneRequired?: boolean
  onPatch: (patch: Partial<SetupDraft>) => void
}

export function SetupOfficerFields({
  prefix,
  name,
  phone,
  email,
  password,
  phoneRequired,
  onPatch,
}: Props) {
  const { t } = useTranslation()
  const patchField = (
    field: 'Name' | 'Phone' | 'Email' | 'Password',
    value: string,
  ) => {
    const key = `${prefix}${field}` as keyof SetupDraft
    onPatch({ [key]: value } as Partial<SetupDraft>)
  }
  return (
    <div className="flex flex-col gap-3 rounded-2xl bg-[var(--bg-glass)] p-3">
      <label className="flex flex-col gap-2 text-sm">
        <span>{t('onboarding.setup.displayName')}</span>
        <PillInput
          value={name}
          onChange={(e) => patchField('Name', e.target.value)}
        />
      </label>
      <label className="flex flex-col gap-2 text-sm">
        <span>{t('onboarding.setup.mobile')}</span>
        <PillInput
          value={phone}
          required={phoneRequired}
          onChange={(e) => patchField('Phone', e.target.value)}
        />
      </label>
      <label className="flex flex-col gap-2 text-sm">
        <span>{t('onboarding.setup.email')}</span>
        <PillInput
          type="email"
          value={email}
          onChange={(e) => patchField('Email', e.target.value)}
        />
      </label>
      <label className="flex flex-col gap-2 text-sm">
        <span>{t('onboarding.setup.password')}</span>
        <PillInput
          type="password"
          value={password}
          onChange={(e) => patchField('Password', e.target.value)}
        />
      </label>
    </div>
  )
}
