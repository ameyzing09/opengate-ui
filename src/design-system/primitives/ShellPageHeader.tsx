import { ArrowLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import {
  formatDeploymentLabel,
  getBuildMetadata,
} from '@src/core/build/buildMetadata'
import { IconTapButton } from '@src/design-system/primitives/IconTapButton'

type Props = {
  title: ReactNode
  backAriaLabel: string
  onBack: () => void
  showVersion?: boolean
}

export function ShellPageHeader({
  title,
  backAriaLabel,
  onBack,
  showVersion = false,
}: Props) {
  const versionLabel = formatDeploymentLabel(getBuildMetadata())
  return (
    <div className="flex items-center gap-2">
      <IconTapButton aria-label={backAriaLabel} onClick={onBack}>
        <ArrowLeft className="size-5" aria-hidden />
      </IconTapButton>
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
