import { useEffect, useState } from 'react'
import { useAppServices } from '@src/app/services/useAppServices'

export function useQueueDepth(): number {
  const { queue } = useAppServices()
  const [depth, setDepth] = useState(0)
  useEffect(() => queue.subscribe((s) => setDepth(s.depth)), [queue])
  return depth
}
