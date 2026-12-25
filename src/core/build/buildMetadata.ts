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

export function formatDeploymentLabel(
  meta: BuildMetadata = getBuildMetadata(),
): string {
  return `v${meta.version} · ${meta.buildId}`
}

export function logDeploymentVersion(): void {
  console.info(`[OpenGate] deployment ${formatDeploymentLabel()}`)
}
