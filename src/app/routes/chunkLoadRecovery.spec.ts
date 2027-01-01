import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  clearChunkReloadFlag,
  installChunkLoadRecovery,
  isChunkLoadError,
  reloadOnceForChunkError,
} from '@src/app/routes/chunkLoadRecovery'

describe('chunkLoadRecovery', () => {
  afterEach(() => {
    clearChunkReloadFlag()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('detects stale hashed chunk fetch failures', () => {
    expect(
      isChunkLoadError(
        new TypeError(
          'Failed to fetch dynamically imported module: http://localhost:8080/assets/CommitteePage-BMEsh_-u.js',
        ),
      ),
    ).toBe(true)
    expect(
      isChunkLoadError(new TypeError('Importing a module script failed.')),
    ).toBe(true)
    expect(isChunkLoadError(new Error('Invalid credentials'))).toBe(false)
    expect(
      isChunkLoadError('Failed to fetch dynamically imported module'),
    ).toBe(false)
    expect(
      isChunkLoadError(
        new Error('Unable to preload CSS for /assets/CommitteePage.css'),
      ),
    ).toBe(true)
  })

  it('cancels vite preload errors only when a reload starts', () => {
    const reload = vi.fn()
    vi.stubGlobal('location', { reload })
    installChunkLoadRecovery()

    const first = new Event('vite:preloadError', { cancelable: true })
    window.dispatchEvent(first)
    expect(first.defaultPrevented).toBe(true)
    expect(reload).toHaveBeenCalledTimes(1)

    const second = new Event('vite:preloadError', { cancelable: true })
    window.dispatchEvent(second)
    expect(second.defaultPrevented).toBe(false)
    expect(reload).toHaveBeenCalledTimes(1)
  })

  it('reloads once for a stale chunk, then stops to avoid a loop', () => {
    const reload = vi.fn()
    vi.stubGlobal('location', { reload })

    expect(reloadOnceForChunkError()).toBe(true)
    expect(reload).toHaveBeenCalledTimes(1)

    expect(reloadOnceForChunkError()).toBe(false)
    expect(reload).toHaveBeenCalledTimes(1)
  })
})
