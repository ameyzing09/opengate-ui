import { animate, type MotionValue } from 'motion/react'
import { snappy } from '@src/design-system/motion'

export function playSlidePuckNudge(
  x: MotionValue<number>,
  reduceMotion: boolean | null,
): void {
  if (reduceMotion) return
  void (async () => {
    await animate(x, 14, snappy)
    await animate(x, 0, snappy)
  })()
}
