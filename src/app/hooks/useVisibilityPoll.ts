import { useEffect, useRef } from 'react'

export function useVisibilityPoll(
  enabled: boolean,
  intervalMs: number,
  tick: () => void | Promise<void>,
): void {
  const tickRef = useRef(tick)

  useEffect(() => {
    tickRef.current = tick
  }, [tick])

  useEffect(() => {
    if (!enabled) return
    const run = () => {
      if (document.visibilityState === 'visible') void tickRef.current()
    }
    run()
    const id = window.setInterval(run, intervalMs)
    return () => window.clearInterval(id)
  }, [enabled, intervalMs, tick])
}
