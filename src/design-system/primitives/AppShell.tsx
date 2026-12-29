import { ArrowLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import {
  formatDeploymentLabel,
  getBuildMetadata,
} from '@src/core/build/buildMetadata'
import { AppShellAccountControl } from '@src/features/auth/AppShellAccountControl'

const SHELL_TRACK = 'mx-auto w-full max-w-[var(--shell-max)] sm:max-w-3xl'

type AppShellProps = {
  header?: ReactNode
  title?: string
  onBack?: () => void
  backLabel?: string
  showVersion?: boolean
  showAccountControl?: boolean
  headerAction?: ReactNode
  footer?: ReactNode
  banner?: ReactNode
  children: ReactNode
}

export function AppShell({
  header,
  title,
  onBack,
  backLabel,
  showVersion = false,
  showAccountControl = true,
  headerAction,
  footer,
  banner,
  children,
}: AppShellProps) {
  const builtInHeader =
    header === undefined && title && onBack && backLabel ? (
      <AppShellTitleRow
        title={title}
        backLabel={backLabel}
        onBack={onBack}
        showVersion={showVersion}
      />
    ) : null
  const headerNode = header ?? builtInHeader
  const account = showAccountControl ? <AppShellAccountControl /> : null

  return (
    <div className="min-h-dvh bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <div
        className={`${SHELL_TRACK} flex min-h-dvh flex-col overscroll-y-contain scroll-smooth`}
        style={{
          padding:
            'var(--safe-top) var(--safe-right) var(--safe-bottom) var(--safe-left)',
        }}
      >
        {banner}
        {headerNode ? (
          <header
            data-testid="app-shell-header"
            className="shrink-0 px-4 pt-4 pb-1"
          >
            <ShellHeaderRow action={headerAction} account={account}>
              {headerNode}
            </ShellHeaderRow>
          </header>
        ) : account ? (
          <header
            data-testid="app-shell-header"
            className="flex shrink-0 justify-end px-4 pt-4 pb-1"
          >
            {account}
          </header>
        ) : null}
        <main className="flex flex-1 flex-col gap-4 px-4 py-3 pb-28">
          {children}
        </main>
        {footer}
      </div>
    </div>
  )
}

function ShellHeaderRow({
  children,
  action,
  account,
}: {
  children: ReactNode
  action?: ReactNode
  account?: ReactNode
}) {
  return (
    <div className="flex items-start gap-2">
      <div className="min-w-0 flex-1">{children}</div>
      {action ? <div className="shrink-0">{action}</div> : null}
      {account}
    </div>
  )
}

export function AppShellTitleRow({
  title,
  backLabel,
  onBack,
  showVersion = false,
}: {
  title: ReactNode
  backLabel: string
  onBack: () => void
  showVersion?: boolean
}) {
  const versionLabel = formatDeploymentLabel(getBuildMetadata())
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        aria-label={backLabel}
        onClick={onBack}
        className="inline-flex min-h-[var(--touch-target)] min-w-[var(--touch-target)] shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)]"
      >
        <ArrowLeft className="size-5" aria-hidden />
      </button>
      <h1 className="min-w-0 flex-1 text-lg font-semibold">{title}</h1>
      {showVersion ? (
        <span
          className="shrink-0 font-mono text-[10px] text-[var(--text-muted)]"
          data-testid="header-app-version"
        >
          {versionLabel}
        </span>
      ) : null}
    </div>
  )
}
