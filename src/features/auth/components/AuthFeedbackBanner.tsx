type AuthFeedbackBannerProps = {
  message: string
}

export function AuthFeedbackBanner({ message }: AuthFeedbackBannerProps) {
  return (
    <p
      role="alert"
      className="rounded-xl border border-[var(--danger)]/30 bg-[var(--danger)]/10 px-3 py-2 text-sm text-[var(--danger)]"
    >
      {message}
    </p>
  )
}
