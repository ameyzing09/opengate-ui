import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/plus-jakarta-sans'
import '@src/i18n/config'
import { AppRoot } from '@src/app/AppRoot'
import { logDeploymentVersion } from '@src/core/build/buildMetadata'
import { initTheme } from '@src/design-system/theme'
import './index.css'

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
