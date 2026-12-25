import { describe, expect, it } from 'vitest'
import {
  formatDeploymentConsoleLine,
  formatDeploymentLabel,
  getBuildMetadata,
} from '@src/core/build/buildMetadata'

describe('buildMetadata', () => {
  it('exposes version and build id from Vite env', () => {
    expect(getBuildMetadata().version.length).toBeGreaterThan(0)
    expect(getBuildMetadata().buildId.length).toBeGreaterThan(0)
  })

  it('formats UI label from package version only', () => {
    expect(
      formatDeploymentLabel({ version: '1.2.3', buildId: 'abc1234' }),
    ).toBe('v1.2.3')
  })

  it('includes build id in console line only', () => {
    expect(
      formatDeploymentConsoleLine({ version: '1.2.3', buildId: 'abc1234' }),
    ).toBe('[OpenGate] deployment v1.2.3 (build abc1234)')
  })
})
