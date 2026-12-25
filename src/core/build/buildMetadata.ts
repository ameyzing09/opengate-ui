export type BuildMetadata = {
  version: string
  buildId: string
}

export function getBuildMetadata(): BuildMetadata {
  return {
    version: import.meta.env.VITE_APP_VERSION,
    buildId: import.meta.env.VITE_BUILD_ID,
  }
}

/** User-visible label: package.json semver only (never git SHA / build id). */
export function formatDeploymentLabel(
  meta: BuildMetadata = getBuildMetadata(),
): string {
  return `v${meta.version}`
}

export function formatDeploymentConsoleLine(
  meta: BuildMetadata = getBuildMetadata(),
): string {
  return `[OpenGate] deployment ${formatDeploymentLabel(meta)} (build ${meta.buildId})`
}

export function logDeploymentVersion(): void {
  console.info(formatDeploymentConsoleLine())
}
