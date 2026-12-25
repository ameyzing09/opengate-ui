import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@src/i18n/config'
import { AppRoot } from '@src/app/AppRoot'
import { logDeploymentVersion } from '@src/core/build/buildMetadata'
import './index.css'

logDeploymentVersion()

const root = document.getElementById('root')
if (!root) {
  throw new Error('Root element #root not found')
}

createRoot(root).render(
  <StrictMode>
    <AppRoot />
  </StrictMode>,
)
