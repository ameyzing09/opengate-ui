import { Lock, Mail, type LucideIcon } from 'lucide-react'
import type { ComponentProps, FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { PillInput } from '@src/design-system/primitives/PillInput'
import { SlideToSubmitButton } from '@src/design-system/primitives/SlideToSubmitButton'
import { AuthFeedbackBanner } from '@src/features/auth/components/AuthFeedbackBanner'

type LoginFormProps = {
  identifier: string
  secret: string
  loading: boolean
  errorMessage: string | null
  noticeMessage: string | null
  onIdentifier: (v: string) => void
  onSecret: (v: string) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
}

export function LoginForm(props: LoginFormProps) {
  const { t } = useTranslation()
  return (
    <form className="flex flex-col gap-4" onSubmit={props.onSubmit} noValidate>
      {props.errorMessage ? (
        <AuthFeedbackBanner message={props.errorMessage} />
      ) : null}
      {props.noticeMessage ? (
        <p
          role="status"
          className="rounded-xl bg-[var(--bg-glass)] px-4 py-2 text-sm text-[var(--text-muted)]"
        >
          {props.noticeMessage}
        </p>
      ) : null}
      <Field
        label={t('auth.identifier')}
        icon={Mail}
        value={props.identifier}
        onChange={(e) => props.onIdentifier(e.target.value)}
        autoComplete="username"
      />
      <Field
        label={t('auth.secret')}
        icon={Lock}
        type="password"
        value={props.secret}
        onChange={(e) => props.onSecret(e.target.value)}
        autoComplete="current-password"
      />
      <SlideToSubmitButton
        type="submit"
        label={t('auth.submit')}
        loading={props.loading}
        disabled={props.loading}
        className="mt-2"
      />
    </form>
  )
}

function Field({
  label,
  ...input
}: ComponentProps<'input'> & { label: string; icon: LucideIcon }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="pl-4 font-medium text-[var(--text-muted)]">{label}</span>
      <PillInput {...input} className="min-h-12 text-base" />
    </label>
  )
}
