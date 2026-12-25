import { useTranslation } from 'react-i18next'
import {
  formatDeploymentLabel,
  getBuildMetadata,
} from '@src/core/build/buildMetadata'

export function DeploymentVersionStamp() {
  const { t } = useTranslation()
  const label = formatDeploymentLabel(getBuildMetadata())
  return (
    <p
      className="pointer-events-none fixed inset-x-0 top-[max(0.25rem,var(--safe-top))] z-50 text-center font-mono text-[10px] leading-tight text-[var(--text-muted)] opacity-80"
      aria-label={t('app.deploymentVersion', { label })}
      data-testid="deployment-version"
    >
      {label}
    </p>
  )
}
