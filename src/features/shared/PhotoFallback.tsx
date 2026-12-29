import { ImageOff } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { IconBadge } from '@src/design-system/primitives/IconBadge'
import { TactileButton } from '@src/design-system/primitives/TactileButton'

type Props = { message: string; caption?: string; onRetry: () => void }

export function PhotoFallback({ message, caption, onRetry }: Props) {
  const { t } = useTranslation()
  return (
    <div
      role="alert"
      className="flex w-full flex-wrap items-center gap-3 rounded-xl bg-[var(--bg-track)] p-2.5 text-sm text-[var(--text-muted)] backdrop-blur-md"
    >
      <IconBadge icon={ImageOff} size="sm" />
      <p className="min-w-0 flex-1 basis-24">
        {caption ? (
          <span className="block text-xs font-semibold">{caption}</span>
        ) : null}
        {message}
      </p>
      <TactileButton variant="ghost" className="text-xs!" onClick={onRetry}>
        {t('ux.retry')}
      </TactileButton>
    </div>
  )
}
