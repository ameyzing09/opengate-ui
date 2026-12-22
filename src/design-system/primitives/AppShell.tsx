import type { ReactNode } from 'react'

type AppShellProps = {
  header?: ReactNode
  footer?: ReactNode
  banner?: ReactNode
  children: ReactNode
}

export function AppShell({ header, footer, banner, children }: AppShellProps) {
  return (
    <div className="min-h-dvh bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <div
        className="mx-auto flex min-h-dvh w-full max-w-[var(--shell-max)] flex-col overscroll-y-contain scroll-smooth sm:max-w-3xl"
        style={{
          padding:
            'var(--safe-top) var(--safe-right) var(--safe-bottom) var(--safe-left)',
        }}
      >
        {banner}
        {header ? (
          <header className="shrink-0 px-4 pt-4">{header}</header>
        ) : null}
        <main className="flex-1 px-4 py-4 pb-28">{children}</main>
        {footer}
      </div>
    </div>
  )
}
