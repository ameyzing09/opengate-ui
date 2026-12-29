import { motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { persistLanguage } from '@src/i18n/config'
import { snappy } from '@src/design-system/motion'

const LANGS = [
  { code: 'en', labelKey: 'lang.en' },
  { code: 'mr', labelKey: 'lang.mr' },
  { code: 'hi', labelKey: 'lang.hi' },
] as const

/* Buttons keep role="button" (E2E hook); the pill is inset for a compact look. */
export function LanguagePills() {
  const { t, i18n } = useTranslation()
  return (
    <div
      className="inline-flex items-center rounded-full bg-[var(--bg-glass)] px-1 [box-shadow:var(--shadow-control)] backdrop-blur-md"
      role="group"
      aria-label={t('a11y.language')}
    >
      {LANGS.map(({ code, labelKey }) => {
        const active = i18n.language === code
        return (
          <button
            key={code}
            type="button"
            lang={code}
            aria-pressed={active}
            className={`relative min-h-[var(--touch-target)] min-w-[var(--touch-target)] rounded-full px-3 text-xs font-semibold ${
              active ? 'text-[var(--accent-ink)]' : 'text-[var(--text-muted)]'
            }`}
            onClick={() => {
              persistLanguage(code)
              void i18n.changeLanguage(code)
            }}
          >
            {active ? (
              <motion.span
                layoutId="login-language-pill"
                transition={snappy}
                aria-hidden
                className="absolute inset-x-0 inset-y-1.5 rounded-full bg-[var(--tint-teal-bg)]"
              />
            ) : null}
            <span className="relative">{t(labelKey)}</span>
          </button>
        )
      })}
    </div>
  )
}
