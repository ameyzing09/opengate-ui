import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Bell, Home, ScanLine, Shield, User } from 'lucide-react'
import { AppShell } from '@src/design-system/primitives/AppShell'
import { BottomNav } from '@src/design-system/primitives/BottomNav'
import { BottomSheet } from '@src/design-system/primitives/BottomSheet'
import { OfflineBanner } from '@src/design-system/primitives/OfflineBanner'
import { TactileButton } from '@src/design-system/primitives/TactileButton'

const LANGS = ['en', 'mr', 'hi'] as const

export default function PlaygroundPage() {
  const { t, i18n } = useTranslation()
  const [tab, setTab] = useState('home')
  const [sheetOpen, setSheetOpen] = useState(false)
  const [offline, setOffline] = useState(false)
  const [loading, setLoading] = useState(false)

  const items = useMemo(
    () => [
      { id: 'home', label: t('nav.home'), icon: Home },
      { id: 'gate', label: t('nav.gate'), icon: Shield },
      { id: 'notices', label: t('nav.notices'), icon: Bell },
      { id: 'profile', label: t('nav.profile'), icon: User },
    ],
    [t],
  )

  const bumpLoading = () => {
    setLoading(true)
    window.setTimeout(() => setLoading(false), 900)
  }

  return (
    <AppShell
      banner={<OfflineBanner offline={offline} />}
      header={
        <h1 className="text-lg font-semibold">{t('playground.title')}</h1>
      }
      footer={
        <BottomNav
          items={items}
          activeId={tab}
          fabIcon={ScanLine}
          fabLabel={t('nav.scan')}
          onSelect={setTab}
          onFab={() => setSheetOpen(true)}
        />
      }
    >
      <section className="flex flex-col gap-4">
        <fieldset className="rounded-xl border border-[var(--border-subtle)] p-3">
          <legend className="px-1 text-xs text-[var(--text-muted)]">
            {t('playground.language')}
          </legend>
          <div className="flex flex-wrap gap-2">
            {LANGS.map((code) => (
              <TactileButton
                key={code}
                variant={i18n.language === code ? 'primary' : 'ghost'}
                onClick={() => void i18n.changeLanguage(code)}
              >
                {code.toUpperCase()}
              </TactileButton>
            ))}
          </div>
        </fieldset>
        <TactileButton onClick={() => setSheetOpen(true)}>
          {t('playground.openSheet')}
        </TactileButton>
        <TactileButton variant="ghost" loading={loading} onClick={bumpLoading}>
          {t('playground.loadingDemo')}
        </TactileButton>
        <TactileButton variant="ghost" onClick={() => setOffline((v) => !v)}>
          {t('playground.toggleOffline')}
        </TactileButton>
        <p className="text-sm text-[var(--text-muted)]">
          {t('playground.activeTab', { tab })}
        </p>
      </section>
      <BottomSheet
        open={sheetOpen}
        title={t('playground.sheetTitle')}
        onClose={() => setSheetOpen(false)}
      >
        <p className="text-sm text-[var(--text-muted)]">
          {t('playground.sheetBody')}
        </p>
      </BottomSheet>
    </AppShell>
  )
}
