import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/plus-jakarta-sans'
import '@src/i18n/config'
import { AppRoot } from '@src/app/AppRoot'
import { registerAppServiceWorker } from '@src/app/pwa/registerAppServiceWorker'
import {
  clearChunkReloadFlag,
  installChunkLoadRecovery,
} from '@src/app/routes/chunkLoadRecovery'
import { logDeploymentVersion } from '@src/core/build/buildMetadata'
import { initTheme } from '@src/design-system/theme'
import './index.css'

installChunkLoadRecovery()
registerAppServiceWorker()
logDeploymentVersion()
initTheme()

const root = document.getElementById('root')
if (!root) {
  throw new Error('Root element #root not found')
}

createRoot(root).render(
  <StrictMode>
    <AppRoot />
  </StrictMode>,
)

window.setTimeout(() => {
  clearChunkReloadFlag()
}, 10_000)
