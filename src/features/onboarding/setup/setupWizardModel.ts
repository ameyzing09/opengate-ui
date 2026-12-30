import type { BootstrapSocietyPayload } from '@src/core/api/onboardingSchemas'

export type SetupLocale = 'en' | 'mr' | 'hi'

export type SetupDraft = {
  societyName: string
  societyCode: string
  publicBaseUrl: string
  defaultLocale: SetupLocale
  registrationNumber: string
  address: string
  chairmanName: string
  chairmanPhone: string
  chairmanEmail: string
  chairmanPassword: string
  secretaryName: string
  secretaryPhone: string
  secretaryEmail: string
  secretaryPassword: string
  treasurerName: string
  treasurerPhone: string
  treasurerEmail: string
  treasurerPassword: string
  gateNames: string[]
  amenityNames: string[]
}

export function defaultSetupDraft(): SetupDraft {
  const origin =
    typeof window !== 'undefined'
      ? window.location.origin
      : 'https://opengate.local'
  return {
    societyName: '',
    societyCode: '',
    publicBaseUrl: origin,
    defaultLocale: 'en',
    registrationNumber: '',
    address: '',
    chairmanName: '',
    chairmanPhone: '',
    chairmanEmail: '',
    chairmanPassword: '',
    secretaryName: '',
    secretaryPhone: '',
    secretaryEmail: '',
    secretaryPassword: '',
    treasurerName: '',
    treasurerPhone: '',
    treasurerEmail: '',
    treasurerPassword: '',
    gateNames: ['Main Gate', 'Service Gate'],
    amenityNames: [],
  }
}

function officer(name: string, phone: string, email: string, password: string) {
  if (!name.trim() || !password.trim()) return undefined
  return {
    displayName: name.trim(),
    phone: phone.trim() || undefined,
    email: email.trim() || undefined,
    password,
  }
}

export function draftToBootstrap(draft: SetupDraft): BootstrapSocietyPayload {
  const amenities =
    draft.amenityNames.length > 0
      ? draft.amenityNames.map((name) => ({
          name: name.trim(),
          openMinute: 360,
          closeMinute: 1320,
        }))
      : undefined
  return {
    societyName: draft.societyName.trim(),
    societyCode: draft.societyCode.trim().toUpperCase(),
    registrationNumber: draft.registrationNumber.trim() || undefined,
    address: draft.address.trim() || undefined,
    publicBaseUrl: draft.publicBaseUrl.trim(),
    defaultLocale: draft.defaultLocale,
    gateNames: draft.gateNames,
    chairman: {
      displayName: draft.chairmanName.trim(),
      phone: draft.chairmanPhone.trim(),
      email: draft.chairmanEmail.trim() || undefined,
      password: draft.chairmanPassword,
    },
    secretary: officer(
      draft.secretaryName,
      draft.secretaryPhone,
      draft.secretaryEmail,
      draft.secretaryPassword,
    ),
    treasurer: officer(
      draft.treasurerName,
      draft.treasurerPhone,
      draft.treasurerEmail,
      draft.treasurerPassword,
    ),
    amenities,
  }
}
