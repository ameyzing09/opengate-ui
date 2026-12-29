import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  getActiveTheme,
  initTheme,
  readStoredTheme,
  setTheme,
  THEME_STORAGE_KEY,
} from '@src/design-system/theme'

afterEach(() => {
  vi.restoreAllMocks()
  localStorage.clear()
  document.documentElement.removeAttribute('data-theme')
})

describe('theme', () => {
  it('defaults to light on boot', () => {
    expect(initTheme()).toBe('light')
    expect(document.documentElement).toHaveAttribute('data-theme', 'light')
  })

  it('ignores unknown stored values', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'sepia')
    expect(readStoredTheme()).toBe('light')
  })

  it('persists and restores the chosen theme', () => {
    setTheme('dark')
    expect(localStorage.getItem('opengate-theme')).toBe('dark')
    document.documentElement.removeAttribute('data-theme')
    expect(initTheme()).toBe('dark')
    expect(getActiveTheme()).toBe('dark')
  })

  it('still applies the theme when storage is blocked', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    expect(initTheme()).toBe('light')
    setTheme('dark')
    expect(getActiveTheme()).toBe('dark')
  })
})
