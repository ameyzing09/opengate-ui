import type { ReactNode } from 'react'
import { AppShellTitleRow } from '@src/design-system/primitives/AppShell'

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
  return (
    <AppShellTitleRow
      title={title}
      backLabel={backAriaLabel}
      onBack={onBack}
      showVersion={showVersion}
    />
  )
}
