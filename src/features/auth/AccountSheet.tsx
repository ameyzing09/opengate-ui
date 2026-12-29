import { LogOut } from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import type { MeResponse } from '@src/core/api/authSchemas'
import { BottomSheet } from '@src/design-system/primitives/BottomSheet'
import { Badge } from '@src/design-system/primitives/Badge'
import { SegmentedControl } from '@src/design-system/primitives/SegmentedControl'
import { useQueueDepth } from '@src/app/hooks/useQueueDepth'
import { useAppServices } from '@src/app/services/useAppServices'
import { persistLanguage } from '@src/i18n/config'

type LangCode = 'en' | 'mr' | 'hi'

type Props = {
  open: boolean
  onClose: () => void
}

export function AccountSheet({ open, onClose }: Props) {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const { auth } = useAppServices()
  const queueDepth = useQueueDepth()
  const [signingOut, setSigningOut] = useState(false)
  const profile = auth.getProfile()

  const lang = (
    i18n.language === 'mr' || i18n.language === 'hi' ? i18n.language : 'en'
  ) as LangCode

  const langOptions = useMemo(
    () => [
      { id: 'en' as const, label: t('account.languageEn') },
      { id: 'mr' as const, label: t('account.languageMr') },
      { id: 'hi' as const, label: t('account.languageHi') },
    ],
    [t],
  )

  if (!profile) return null

  const onSignOut = async () => {
    if (signingOut) return
    setSigningOut(true)
    try {
      await auth.logout()
    } catch {
      /* local session cleared in AuthSessionService.logout finally */
    } finally {
      navigate('/login', { replace: true })
    }
  }

  return (
    <BottomSheet
      open={open}
      title={t('account.title')}
      onClose={onClose}
      footer={
        <SignOutButton
          loading={signingOut}
          onSignOut={() => void onSignOut()}
        />
      }
    >
      <ProfileBlock profile={profile} />
      <div className="mt-4 flex flex-col gap-2">
        <p className="text-sm font-medium">{t('account.language')}</p>
        <SegmentedControl
          value={lang}
          options={langOptions}
          onChange={(code) => {
            persistLanguage(code)
            void i18n.changeLanguage(code)
          }}
          aria-label={t('account.language')}
        />
      </div>
      {profile.role === 'GUARD' && queueDepth > 0 ? (
        <GuardOfflineNotice count={queueDepth} />
      ) : null}
    </BottomSheet>
  )
}

function ProfileBlock({ profile }: { profile: MeResponse }) {
  const { t } = useTranslation()
  return (
    <ProfileCard>
      <p className="text-xs text-[var(--text-muted)]">
        {t('account.signedInAs')}
      </p>
      <p className="text-base font-semibold">{profile.displayName}</p>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <Badge tone="neutral">{t(`account.role.${profile.role}`)}</Badge>
        {profile.flatLabel ? (
          <span className="text-sm text-[var(--text-muted)]">
            {t('flatKyc.flatLabel', { flat: profile.flatLabel })}
          </span>
        ) : null}
      </div>
    </ProfileCard>
  )
}

function GuardOfflineNotice({ count }: { count: number }) {
  const { t } = useTranslation()
  return (
    <p
      role="status"
      className="mt-4 rounded-xl border border-[var(--badge-warning-border)] bg-[var(--badge-warning-bg)] px-3 py-2 text-sm text-[var(--badge-warning-fg)]"
    >
      {t('account.offlineWarning', { count })}
    </p>
  )
}

function ProfileCard({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
      {children}
    </div>
  )
}

function SignOutButton({
  loading,
  onSignOut,
}: {
  loading: boolean
  onSignOut: () => void
}) {
  const { t } = useTranslation()
  return (
    <button
      type="button"
      disabled={loading}
      onClick={onSignOut}
      className="inline-flex min-h-[var(--touch-target)] w-full flex-row items-center justify-center gap-2 rounded-xl border border-[var(--danger)] bg-transparent text-sm font-semibold text-[var(--danger)] disabled:opacity-50"
    >
      <LogOut className="size-5" aria-hidden />
      {loading ? t('account.signingOut') : t('account.signOut')}
    </button>
  )
}
