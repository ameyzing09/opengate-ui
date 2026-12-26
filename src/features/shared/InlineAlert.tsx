import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { TactileButton } from '@src/design-system/primitives/TactileButton'

type InlineAlertProps = {
  message: string
  onRetry?: () => void
  children?: ReactNode
}

export function InlineAlert({ message, onRetry, children }: InlineAlertProps) {
  const { t } = useTranslation()
  return (
    <div
      role="alert"
      className="flex flex-col gap-2 rounded-xl border border-[var(--danger)]/30 bg-[var(--danger)]/10 px-3 py-2 text-sm text-[var(--danger)]"
    >
      <p>{message}</p>
      {children}
      {onRetry ? (
        <TactileButton
          variant="ghost"
          className="!min-h-[var(--touch-target)]"
          onClick={onRetry}
        >
          {t('ux.retry')}
        </TactileButton>
      ) : null}
    </div>
  )
}
