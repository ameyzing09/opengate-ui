import { useTranslation } from 'react-i18next'
import { persistLanguage } from '@src/i18n/config'
import { TactileButton } from '@src/design-system/primitives/TactileButton'

const LANGS = [
  { code: 'en', labelKey: 'lang.en' },
  { code: 'mr', labelKey: 'lang.mr' },
  { code: 'hi', labelKey: 'lang.hi' },
] as const

export function LanguagePills() {
  const { t, i18n } = useTranslation()
  return (
    <div
      className="flex flex-wrap justify-end gap-1"
      role="group"
      aria-label={t('a11y.language')}
    >
      {LANGS.map(({ code, labelKey }) => (
        <TactileButton
          key={code}
          variant={i18n.language === code ? 'primary' : 'ghost'}
          className="!min-w-0 px-3 text-xs"
          onClick={() => {
            persistLanguage(code)
            void i18n.changeLanguage(code)
          }}
        >
          {t(labelKey)}
        </TactileButton>
      ))}
    </div>
  )
}
