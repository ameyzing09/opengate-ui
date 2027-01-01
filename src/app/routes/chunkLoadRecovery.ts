const RELOAD_KEY = 'opengate.chunk-reload'

const CHUNK_ERROR =
  /Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed|Unable to preload CSS/i

let memoryReloadAttempted = false

function errorMessage(error: unknown): string | null {
  if (error instanceof Error) return error.message
  if (
    typeof error === 'object' &&
    error !== null &&
    'message' in error &&
    typeof error.message === 'string'
  ) {
    return error.message
  }
  return null
}

export function isChunkLoadError(error: unknown): boolean {
  const message = errorMessage(error)
  return message !== null && CHUNK_ERROR.test(message)
}

function readReloadFlag(): boolean {
  if (memoryReloadAttempted) return true
  try {
    return sessionStorage.getItem(RELOAD_KEY) === '1'
  } catch {
    return memoryReloadAttempted
  }
}

export function hasChunkReloadBeenAttempted(): boolean {
  return readReloadFlag()
}

function writeReloadFlag(): void {
  memoryReloadAttempted = true
  try {
    sessionStorage.setItem(RELOAD_KEY, '1')
  } catch {
    /* private mode: in-memory flag still blocks a loop */
  }
}

export function clearChunkReloadFlag(): void {
  memoryReloadAttempted = false
  try {
    sessionStorage.removeItem(RELOAD_KEY)
  } catch {
    /* private mode */
  }
}

/** Reload once after a deploy leaves the tab on stale hashed chunks. */
export function reloadOnceForChunkError(): boolean {
  if (readReloadFlag()) return false
  writeReloadFlag()
  window.location.reload()
  return true
}

export function importWithChunkRecovery<T>(
  importFn: () => Promise<T>,
): Promise<T> {
  return importFn().catch((error: unknown) => {
    if (isChunkLoadError(error) && reloadOnceForChunkError()) {
      return new Promise<T>(() => undefined)
    }
    throw error
  })
}

let recoveryInstalled = false

export function installChunkLoadRecovery(): void {
  if (recoveryInstalled) return
  recoveryInstalled = true
  window.addEventListener('vite:preloadError', (event) => {
    if (reloadOnceForChunkError()) event.preventDefault()
  })
  window.addEventListener('unhandledrejection', (event) => {
    if (!isChunkLoadError(event.reason)) return
    if (reloadOnceForChunkError()) event.preventDefault()
  })
}
