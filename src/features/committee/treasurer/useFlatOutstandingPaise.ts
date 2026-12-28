import { useEffect, useState } from 'react'
import { useAppServices } from '@src/app/services/useAppServices'

type Snapshot = { flatId: string; paise: number }

export function useFlatOutstandingPaise(flatId: string | null) {
  const { ledger } = useAppServices()
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null)

  useEffect(() => {
    if (!flatId) return
    let cancelled = false
    void ledger
      .listBills({ flatId })
      .then((bills) => {
        if (cancelled) return
        setSnapshot({
          flatId,
          paise: bills.reduce(
            (sum, b) => sum + Math.max(0, b.amountPaise - b.paidPaise),
            0,
          ),
        })
      })
      .catch(() => {
        if (!cancelled) setSnapshot({ flatId, paise: 0 })
      })
    return () => {
      cancelled = true
    }
  }, [ledger, flatId])

  const loading = Boolean(flatId && snapshot?.flatId !== flatId)
  const paise = flatId && snapshot?.flatId === flatId ? snapshot.paise : 0

  return { paise, loading }
}
