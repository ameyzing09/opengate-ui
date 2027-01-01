const UPDATE_MS = 60_000

/** Register the PWA worker and reload when a new deploy takes control. */
export function registerAppServiceWorker(): void {
  if (!('serviceWorker' in navigator) || import.meta.env.DEV) return

  let hadController = Boolean(navigator.serviceWorker.controller)
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController) {
      hadController = true
      return
    }
    window.location.reload()
  })

  const register = () => {
    void navigator.serviceWorker
      .register('/sw.js', { scope: '/' })
      .then((registration) => {
        window.setInterval(() => {
          void registration.update()
        }, UPDATE_MS)
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible') {
            void registration.update()
          }
        })
      })
  }

  if (document.readyState === 'complete') register()
  else window.addEventListener('load', register)
}
