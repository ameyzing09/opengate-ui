import { useSyncExternalStore } from 'react'

export type Theme = 'light' | 'dark'

export const THEME_STORAGE_KEY = 'opengate-theme'
const DEFAULT_THEME: Theme = 'light'
const listeners = new Set<() => void>()

function parseTheme(value: string | null): Theme {
  return value === 'dark' ? 'dark' : DEFAULT_THEME
}

export function readStoredTheme(): Theme {
  try {
    return parseTheme(localStorage.getItem(THEME_STORAGE_KEY))
  } catch {
    // Storage can be blocked (private mode); fall back to the default theme.
    return DEFAULT_THEME
  }
}

export function getActiveTheme(): Theme {
  return parseTheme(document.documentElement.getAttribute('data-theme'))
}

function applyTheme(theme: Theme): void {
  document.documentElement.setAttribute('data-theme', theme)
  const canvas = getComputedStyle(document.documentElement)
    .getPropertyValue('--bg-canvas')
    .trim()
  if (canvas) {
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', canvas)
  }
  listeners.forEach((notify) => notify())
}

/** Apply the persisted theme before the first render. */
export function initTheme(): Theme {
  const theme = readStoredTheme()
  applyTheme(theme)
  return theme
}

export function setTheme(theme: Theme): void {
  applyTheme(theme)
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme)
  } catch {
    // The theme still applies for this session when storage is unavailable.
  }
}

function subscribe(notify: () => void): () => void {
  listeners.add(notify)
  return () => {
    listeners.delete(notify)
  }
}

export function useTheme(): [Theme, (theme: Theme) => void] {
  const theme = useSyncExternalStore(
    subscribe,
    getActiveTheme,
    () => DEFAULT_THEME,
  )
  return [theme, setTheme]
}
